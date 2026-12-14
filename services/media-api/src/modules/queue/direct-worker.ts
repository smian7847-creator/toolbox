import { spawn } from 'child_process';
import * as path from 'path';
import * as fs from 'fs';
import { prisma } from '../../lib/prisma';
import { emitJobUpdate } from '../../lib/event-bus';
import { getStorage } from '../../lib/storage';
import { resolveYtDlpBinary, resolveFfmpegBinary, resolveFfprobeBinary, youtubeExtractorArgs, proxyArgs } from '../../lib/binary';

const DOWNLOAD_DIR = process.env.DOWNLOAD_DIR ?? path.join(process.cwd(), 'downloads');
if (!fs.existsSync(DOWNLOAD_DIR)) fs.mkdirSync(DOWNLOAD_DIR, { recursive: true });

interface VideoInfo {
  codec: string | null;
  audioCodec: string | null;
  resolution: string | null;
  durationSeconds: number | null;
}

function getVideoInfo(filePath: string): Promise<VideoInfo> {
  return new Promise((resolve) => {
    const ffprobeBin = resolveFfprobeBinary();
    const proc = spawn(ffprobeBin, [
      '-v', 'quiet', '-print_format', 'json', '-show_streams', '-show_format', filePath,
    ]);
    let out = '';
    proc.stdout.on('data', (d: Buffer) => { out += d.toString(); });
    proc.on('close', () => {
      try {
        const data = JSON.parse(out) as {
          streams: Array<{ codec_type: string; codec_name: string; width?: number; height?: number }>;
          format?: { duration?: string };
        };
        const video = data.streams.find((s) => s.codec_type === 'video');
        const audio = data.streams.find((s) => s.codec_type === 'audio');
        const dur = parseFloat(data.format?.duration ?? '0');
        const resolution = video?.width && video?.height ? `${video.width}×${video.height}` : null;
        resolve({
          codec: video?.codec_name ?? null,
          audioCodec: audio?.codec_name ?? null,
          resolution,
          durationSeconds: dur > 0 ? dur : null,
        });
      } catch {
        resolve({ codec: null, audioCodec: null, resolution: null, durationSeconds: null });
      }
    });
    proc.on('error', () => resolve({ codec: null, audioCodec: null, resolution: null, durationSeconds: null }));
  });
}

function transcodeToH264(
  inputPath: string,
  outputPath: string,
  jobId: string,
  durationSeconds: number | null,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const ffmpegBin = resolveFfmpegBinary();
    const proc = spawn(ffmpegBin, [
      '-i', inputPath,
      '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast',
      '-c:a', 'copy',
      '-movflags', '+faststart',
      '-y', outputPath,
    ]);

    proc.stderr.on('data', async (d: Buffer) => {
      const line = d.toString();
      process.stderr.write(`[ffmpeg] ${line}`);
      // Parse ffmpeg progress: "time=HH:MM:SS.ss"
      if (durationSeconds && durationSeconds > 0) {
        const m = line.match(/time=(\d+):(\d+):(\d+\.\d+)/);
        if (m) {
          const secs = parseInt(m[1]) * 3600 + parseInt(m[2]) * 60 + parseFloat(m[3]);
          const pct = Math.min(99, Math.round((secs / durationSeconds) * 100));
          try {
            await prisma.downloadJob.update({ where: { id: jobId }, data: { progress: pct } });
            emitJobUpdate({ id: jobId, status: 'processing', progress: pct, speed: null, eta: null, error: null });
          } catch { /* ignore */ }
        }
      }
    });

    let timedOut = false;
    killAfter(proc, TRANSCODE_TIMEOUT_MS, () => { timedOut = true; });
    proc.on('close', (code) => {
      if (timedOut) reject(new TimeLimitError('Converting the video took too long and was stopped. Try a lower quality.'));
      else if (code === 0) resolve();
      else reject(new Error(`ffmpeg exit ${code}`));
    });
    proc.on('error', reject);
  });
}

const MAX_ATTEMPTS = 3;

// One job runs at a time, so a stuck yt-dlp or ffmpeg would hold up every
// download behind it. Each run gets a time limit (minutes, from the env).
const DOWNLOAD_TIMEOUT_MS = (Number(process.env.DOWNLOAD_TIMEOUT_MINUTES) || 30) * 60_000;
const TRANSCODE_TIMEOUT_MS = (Number(process.env.TRANSCODE_TIMEOUT_MINUTES) || 30) * 60_000;

/** Raised when a run passes its time limit; such a job is not retried. */
class TimeLimitError extends Error {}

function killAfter(proc: ReturnType<typeof spawn>, ms: number, onTimeout: () => void) {
  const timer = setTimeout(() => {
    onTimeout();
    proc.kill('SIGKILL');
  }, ms);
  proc.on('close', () => clearTimeout(timer));
}
let running = false;

// Track per-job attempt counts in memory
const attempts = new Map<string, number>();

function parseProgress(line: string): number | null {
  const m = line.match(/\[download\]\s+([\d.]+)%/);
  return m ? parseFloat(m[1]) : null;
}
function parseSpeed(line: string): string | null {
  const m = line.match(/([\d.]+ ?[KMG]iB\/s)/i);
  return m ? m[1] : null;
}
function parseEta(line: string): string | null {
  const m = line.match(/ETA\s+([\d:]+)/);
  return m ? m[1] : null;
}

import archiver from 'archiver';
import { sourceHost, trackEvent } from '../../lib/platform-events';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const createArchive = (archiver as any).default || archiver;

function isPlaylistUrl(url: string): boolean {
  return /[?&]list=|(?:playlist|album|sets)\//i.test(url);
}

function zipDirectory(sourceDir: string, outZipPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(outZipPath);
    const archive = createArchive('zip', { zlib: { level: 6 } });
    output.on('close', resolve);
    archive.on('error', reject);
    archive.pipe(output);
    archive.directory(sourceDir, false);
    archive.finalize();
  });
}

async function runJob(jobId: string, sourceUrl: string, qualityId: string, audioOnly: boolean) {
  await prisma.downloadJob.update({ where: { id: jobId }, data: { status: 'downloading', progress: 0 } });
  emitJobUpdate({ id: jobId, status: 'downloading', progress: 0, speed: null, eta: null, error: null });

  const isPlaylist = isPlaylistUrl(sourceUrl);
  const jobFolder = path.join(DOWNLOAD_DIR, jobId);

  const args: string[] = [
    '--newline',
    '--js-runtimes', 'node',
    '--remote-components', 'ejs:github',
    '--extractor-args', youtubeExtractorArgs(),
    '--no-check-certificates',
    '--geo-bypass',
    ...proxyArgs(sourceUrl),
  ];

  // Auto-detect cookies if provided via Render Secret Files or Environment Variable
  // Note: Render mounts /etc/secrets as read-only. yt-dlp tries to write/update session cookies,
  // causing "Errno 30 Read-only file system". We copy to writable DOWNLOAD_DIR first!
  const writableCookiesPath = path.join(DOWNLOAD_DIR, 'cookies.txt');
  const renderSecretCookies = '/etc/secrets/cookies.txt';
  const customCookiesPath = process.env.COOKIES_PATH;

  // COOKIES_B64 comes first, as in downloads.service.ts: the all-in-one Render image
  // passes the secret file through it, because the API cannot read /etc/secrets.
  if (process.env.COOKIES_B64) {
    try {
      fs.writeFileSync(writableCookiesPath, Buffer.from(process.env.COOKIES_B64, 'base64').toString('utf-8'));
      args.push('--cookies', writableCookiesPath);
    } catch { /* ignore */ }
  } else if (fs.existsSync(renderSecretCookies)) {
    try {
      fs.copyFileSync(renderSecretCookies, writableCookiesPath);
      args.push('--cookies', writableCookiesPath);
    } catch {
      args.push('--cookies', renderSecretCookies);
    }
  } else if (customCookiesPath && fs.existsSync(customCookiesPath)) {
    try {
      fs.copyFileSync(customCookiesPath, writableCookiesPath);
      args.push('--cookies', writableCookiesPath);
    } catch {
      args.push('--cookies', customCookiesPath);
    }
  } else if (fs.existsSync(writableCookiesPath)) {
    args.push('--cookies', writableCookiesPath);
  }

  let outputTemplate: string;
  if (isPlaylist) {
    if (!fs.existsSync(jobFolder)) fs.mkdirSync(jobFolder, { recursive: true });
    outputTemplate = path.join(jobFolder, '%(playlist_index)02d - %(title)s.%(ext)s');
    args.push('-o', outputTemplate, '--yes-playlist');
  } else {
    // Include the actual song/video title in the filename
    outputTemplate = path.join(DOWNLOAD_DIR, `${jobId}___%(title).150B.%(ext)s`);
    args.push('-o', outputTemplate, '--no-playlist');
  }

  // Determine format flags
  if (audioOnly) {
    let audioFormat = 'mp3';
    let audioQuality = '320k';

    if (qualityId.includes('flac')) {
      audioFormat = 'flac';
    } else if (qualityId.includes('m4a')) {
      audioFormat = 'm4a';
    } else if (qualityId.includes('192')) {
      audioQuality = '192k';
    }

    args.push(
      '-x',
      '--audio-format', audioFormat,
      '--audio-quality', audioQuality,
      '--embed-thumbnail',
      '--add-metadata'
    );
  } else {
    let h = 1080;
    if (qualityId.includes(':')) {
      const parts = qualityId.split(':');
      const parsedH = parts.length >= 2 ? parseInt(parts[1], 10) : NaN;
      if (!isNaN(parsedH) && parsedH > 0) h = parsedH;
    } else {
      const parsedH = parseInt(qualityId.replace(/[^0-9]/g, ''), 10);
      if (!isNaN(parsedH) && parsedH > 0) h = parsedH;
    }

    args.push(
      '-f', `bestvideo[height<=${h}]+bestaudio/best[height<=${h}]/best`,
      '--format-sort', 'height,vcodec:h264,br',
      '--merge-output-format', 'mp4'
    );
  }

  const ffmpegLocation = resolveFfmpegBinary();
  if (ffmpegLocation && ffmpegLocation !== 'ffmpeg') {
    args.push('--ffmpeg-location', path.dirname(ffmpegLocation));
  }

  // Argument injection defense: separate options from the target URL
  args.push('--', sourceUrl);

  // Hide the proxy's user name and password from the logs.
  const loggedArgs = args.map((a, i) => (args[i - 1] === '--proxy' ? a.replace(/\/\/[^@/]*@/, '//***@') : a));
  console.log(`[direct-worker] yt-dlp args: ${loggedArgs.join(' ')}`);

  await new Promise<void>((resolve, reject) => {
    const binary = resolveYtDlpBinary();
    const proc = spawn(binary, args, { env: { ...process.env, PYTHONUNBUFFERED: '1' } });

    let timedOut = false;
    killAfter(proc, DOWNLOAD_TIMEOUT_MS, () => { timedOut = true; });
    let postProcessing = false;

    proc.stdout.on('data', async (chunk: Buffer) => {
      for (const line of chunk.toString().split('\n')) {
        // Merging, audio extraction and tagging come after the download reaches 100%.
        if (!postProcessing && /^\[(Merger|ExtractAudio|EmbedThumbnail|Metadata|FixupM3u8|VideoConvertor)\]/.test(line)) {
          postProcessing = true;
          try {
            await prisma.downloadJob.update({ where: { id: jobId }, data: { status: 'processing', progress: 99 } });
            emitJobUpdate({ id: jobId, status: 'processing', progress: 99, speed: null, eta: null, error: null });
          } catch { /* ignore */ }
          continue;
        }
        if (postProcessing) continue;
        const progress = parseProgress(line);
        if (progress !== null) {
          const speed = parseSpeed(line);
          const eta = parseEta(line);
          try {
            await prisma.downloadJob.update({
              where: { id: jobId },
              data: { progress: Math.round(progress), speed: speed ?? undefined, eta: eta ?? undefined },
            });
            emitJobUpdate({ id: jobId, status: 'downloading', progress: Math.round(progress), speed, eta, error: null });
          } catch { /* ignore */ }
        }
      }
    });

    const stderrLines: string[] = [];
    proc.stderr.on('data', (d: Buffer) => {
      const text = d.toString();
      stderrLines.push(text);
      process.stderr.write(`[direct-worker] ${text}`);
    });
    proc.on('close', (code) => {
      if (timedOut) {
        reject(new TimeLimitError('The download took too long and was stopped. Try a lower quality or a shorter video.'));
      } else if (code === 0) {
        resolve();
      } else {
        const errorDetail = stderrLines.join('').trim().split('\n').filter(Boolean).slice(-3).join(' ') || `Exit code ${code}`;
        reject(new Error(errorDetail));
      }
    });
    proc.on('error', reject);
  });

  let fileName: string;
  let localPath: string;

  if (isPlaylist) {
    // Switch status to packaging zip
    await prisma.downloadJob.update({ where: { id: jobId }, data: { status: 'processing', progress: 95 } });
    emitJobUpdate({ id: jobId, status: 'processing', progress: 95, speed: null, eta: null, error: null });

    fileName = `${jobId}_album.zip`;
    localPath = path.join(DOWNLOAD_DIR, fileName);
    await zipDirectory(jobFolder, localPath);

    // Clean up temporary folder
    try {
      fs.rmSync(jobFolder, { recursive: true, force: true });
    } catch { /* ignore */ }
  } else {
    // Locate single output file
    const files = fs.readdirSync(DOWNLOAD_DIR).filter((f) => f.startsWith(jobId) && !f.endsWith('.tmp'));
    const diskFileName = files[0] ?? `${jobId}.${audioOnly ? 'mp3' : 'mp4'}`;
    fileName = diskFileName.includes('___') ? diskFileName.split('___').slice(1).join('___') : diskFileName;
    localPath = path.join(DOWNLOAD_DIR, diskFileName);

    let finalCodec: string | null = null;
    let finalResolution: string | null = null;

    if (!audioOnly && localPath.endsWith('.mp4')) {
      const { codec: videoCodec, resolution, durationSeconds } = await getVideoInfo(localPath);
      finalCodec = videoCodec;
      finalResolution = resolution;

      // YouTube serves above 1080p only as VP9/AV1. Converting those to H.264 takes
      // far too long on the server's single CPU, so they are delivered as they
      // are (modern browsers, VLC and phones play them). Up to 1080p, H.264 is
      // picked at download time, and the rare VP9/AV1-only video is converted.
      // The shorter side, so an upright 1080×1920 short still counts as 1080p.
      const [w, h] = (resolution ?? '').split('×').map(Number);
      const shortSide = w && h ? Math.min(w, h) : 0;
      if ((videoCodec === 'vp9' || videoCodec === 'av1') && shortSide > 1080) {
        console.log(`[direct-worker] ${videoCodec.toUpperCase()} ${resolution} kept as is (no re-encode above 1080p)`);
      } else if (videoCodec === 'vp9' || videoCodec === 'av1') {
        console.log(`[direct-worker] ${videoCodec.toUpperCase()} detected — re-encoding to h264 (${durationSeconds?.toFixed(0) ?? '?'}s)`);
        const stillExists = await prisma.downloadJob.findUnique({ where: { id: jobId } });
        if (stillExists) {
          await prisma.downloadJob.update({ where: { id: jobId }, data: { status: 'processing', progress: 0 } });
          emitJobUpdate({ id: jobId, status: 'processing', progress: 0, speed: null, eta: null, error: null });
          const h264Path = path.join(DOWNLOAD_DIR, `${jobId}_h264.mp4`);
          await transcodeToH264(localPath, h264Path, jobId, durationSeconds);
          try { fs.unlinkSync(localPath); } catch { /* ignore */ }
          fs.renameSync(h264Path, localPath);
          finalCodec = 'h264';
          console.log(`[direct-worker] Re-encode complete → ${fileName}`);
        }
      }
    } else if (audioOnly) {
      const { audioCodec } = await getVideoInfo(localPath);
      finalCodec = audioCodec ?? (qualityId.includes('flac') ? 'flac' : 'mp3');
      finalResolution = 'Audio';
    }

    const storage = getStorage();
    const storageKey = await storage.save(localPath, path.basename(localPath));
    const sizeBytes = await storage.sizeBytes(storageKey);

    await prisma.downloadResult.create({
      data: {
        jobId,
        fileName,
        storagePath: storageKey,
        fileSizeBytes: sizeBytes,
        resolution: finalResolution,
        codec: finalCodec,
      },
    });
    await prisma.downloadJob.update({ where: { id: jobId }, data: { status: 'completed', progress: 100 } });

    emitJobUpdate({ id: jobId, status: 'completed', progress: 100, speed: null, eta: null, error: null });
    console.log(`[direct-worker] ✓ Job ${jobId} → ${fileName} (${finalResolution ?? 'n/a'}, ${finalCodec ?? 'n/a'})`);
    return;
  }

  const storage = getStorage();
  const storageKey = await storage.save(localPath, path.basename(localPath));
  const sizeBytes = await storage.sizeBytes(storageKey);

  await prisma.downloadResult.create({
    data: {
      jobId,
      fileName,
      storagePath: storageKey,
      fileSizeBytes: sizeBytes,
      resolution: 'Album ZIP',
      codec: 'zip',
    },
  });
  await prisma.downloadJob.update({ where: { id: jobId }, data: { status: 'completed', progress: 100 } });

  emitJobUpdate({ id: jobId, status: 'completed', progress: 100, speed: null, eta: null, error: null });
  console.log(`[direct-worker] ✓ Job ${jobId} → ${fileName}`);
}

async function processNext() {
  if (running) return;

  const job = await prisma.downloadJob.findFirst({
    where: { status: 'queued' },
    orderBy: { createdAt: 'asc' },
  });
  if (!job) return;

  running = true;
  const jobAttempts = (attempts.get(job.id) ?? 0) + 1;
  attempts.set(job.id, jobAttempts);

  try {
    const startedAt = Date.now();
    await runJob(job.id, job.sourceUrl, job.qualityId, job.audioOnly);
    attempts.delete(job.id);
    const result = await prisma.downloadResult.findUnique({ where: { jobId: job.id } }).catch(() => null);
    trackEvent({
      eventType: 'download_completed',
      status: 'success',
      userRef: job.userId,
      visitorId: job.visitorId,
      metadata: {
        job_id: job.id,
        site: sourceHost(job.sourceUrl),
        quality: job.qualityId,
        audio_only: job.audioOnly,
        file_name: result?.fileName ?? null,
        size_bytes: result?.fileSizeBytes != null ? Number(result.fileSizeBytes) : null,
        duration_seconds: Math.round((Date.now() - startedAt) / 100) / 10,
        attempts: jobAttempts,
      },
    });
  } catch (err: unknown) {
    const e = err as Error;
    console.error(`[direct-worker] ✗ Job ${job.id} attempt ${jobAttempts}/${MAX_ATTEMPTS}:`, e.message);

    if (jobAttempts < MAX_ATTEMPTS && !(err instanceof TimeLimitError)) {
      // Requeue with exponential backoff delay
      const delay = Math.pow(2, jobAttempts) * 3000;
      console.log(`[direct-worker] Retrying job ${job.id} in ${delay / 1000}s`);
      try {
        await prisma.downloadJob.update({ where: { id: job.id }, data: { status: 'queued', progress: 0 } });
        emitJobUpdate({ id: job.id, status: 'queued', progress: 0, speed: null, eta: null, error: null });
      } catch { /* job was deleted — nothing to requeue */ }
      setTimeout(() => { running = false; void processNext(); }, delay);
      return;
    }

    // All attempts exhausted
    try {
      await prisma.downloadJob.update({ where: { id: job.id }, data: { status: 'failed', error: e.message } });
      trackEvent({
        eventType: 'download_failed',
        status: 'failed',
        userRef: job.userId,
        visitorId: job.visitorId,
        metadata: { job_id: job.id, site: sourceHost(job.sourceUrl), quality: job.qualityId, attempts: jobAttempts, error: e.message.slice(0, 200) },
      });
      emitJobUpdate({ id: job.id, status: 'failed', progress: 0, speed: null, eta: null, error: e.message });
    } catch { /* job was deleted — nothing to mark failed */ }
    attempts.delete(job.id);
  } finally {
    if (running) running = false;
  }
}

/**
 * Jobs left "downloading" or "processing" by a restart or redeploy are never
 * picked up again, and they would count against the visitor's limit of three
 * active downloads for good. This worker is the only one, so any such job at
 * start-up was interrupted: mark it failed so the visitor can try again.
 */
async function failInterruptedJobs() {
  try {
    const { count } = await prisma.downloadJob.updateMany({
      where: { status: { in: ['downloading', 'processing'] } },
      data: { status: 'failed', error: 'The server restarted during this download. Please try again.' },
    });
    if (count > 0) console.log(`[direct-worker] Marked ${count} interrupted job(s) as failed`);
  } catch (e) {
    console.error('[direct-worker] Could not clean up interrupted jobs:', (e as Error).message);
  }
}

export function startDirectWorker(intervalMs = 3000) {
  console.log(`[direct-worker] Started — polling every ${intervalMs}ms, max ${MAX_ATTEMPTS} attempts per job`);
  void failInterruptedJobs().finally(() => {
    setInterval(() => { void processNext(); }, intervalMs);
  });
}
