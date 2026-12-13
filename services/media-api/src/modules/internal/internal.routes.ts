import crypto from 'crypto';
import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { prisma } from '../../lib/prisma';
import { getStorage } from '../../lib/storage';

/**
 * Routes for the platform admin portal (docs-api). Never public: nginx blocks
 * /api/internal, and every call needs the shared PLATFORM_EVENTS_TOKEN.
 */

/** A running job that has not reported for this long is treated as stuck. */
const STUCK_AFTER_MS = 10 * 60 * 1000;

function tokenMatches(given: unknown): boolean {
  const expected = process.env.PLATFORM_EVENTS_TOKEN;
  if (!expected || typeof given !== 'string') return false;
  const digest = (value: string) => crypto.createHash('sha256').update(value).digest();
  return crypto.timingSafeEqual(digest(given), digest(expected));
}

function canRetry(job: { status: string; updatedAt: Date }): boolean {
  if (job.status === 'failed') return true;
  return (
    (job.status === 'downloading' || job.status === 'processing') &&
    Date.now() - job.updatedAt.getTime() > STUCK_AFTER_MS
  );
}

const lookupBody = z.object({ ids: z.array(z.string().max(64)).max(100) });
const usersQuery = z.object({
  q: z.string().max(200).optional(),
  limit: z.coerce.number().int().min(1).max(10_000).default(20),
});

export const internalRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('onRequest', async (request, reply) => {
    if (!tokenMatches(request.headers['x-internal-token'])) {
      return reply.status(404).send({ message: 'Not found' });
    }
  });

  app.post('/jobs/lookup', async (request, reply) => {
    const body = lookupBody.safeParse(request.body);
    if (!body.success) return reply.status(400).send({ message: 'Invalid ids' });
    const jobs = await prisma.downloadJob.findMany({ where: { id: { in: body.data.ids } } });
    return {
      items: jobs.map((job) => ({
        id: job.id,
        status: job.status,
        progress: job.progress,
        canRetry: canRetry(job),
      })),
    };
  });

  app.post('/jobs/:id/retry', async (request, reply) => {
    const { id } = request.params as { id: string };
    const job = await prisma.downloadJob.findUnique({ where: { id } });
    if (!job) return reply.status(404).send({ message: 'This download is older than 24 hours and was cleaned up.' });
    if (!canRetry(job)) return reply.status(409).send({ message: 'This download is not failed or stuck.' });
    // The worker picks up every job marked as queued
    await prisma.downloadJob.update({
      where: { id },
      data: { status: 'queued', progress: 0, speed: null, eta: null, error: null },
    });
    return { id, status: 'queued' };
  });

  app.delete('/jobs/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const job = await prisma.downloadJob.findUnique({ where: { id }, include: { result: true } });
    if (!job) return reply.status(404).send({ message: 'Download not found' });
    if (job.result) {
      await getStorage().delete(job.result.storagePath).catch((err: unknown) => {
        request.log.warn({ err, jobId: id }, 'could not delete downloaded file');
      });
    }
    await prisma.$transaction([
      prisma.downloadResult.deleteMany({ where: { jobId: id } }),
      prisma.downloadJob.delete({ where: { id } }),
    ]);
    return reply.status(204).send();
  });

  app.get('/users', async (request, reply) => {
    const query = usersQuery.safeParse(request.query);
    if (!query.success) return reply.status(400).send({ message: 'Invalid query' });
    const { q, limit } = query.data;
    const where = q
      ? {
          OR: [
            { email: { contains: q, mode: 'insensitive' as const } },
            { name: { contains: q, mode: 'insensitive' as const } },
          ],
        }
      : {};
    const [items, total] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
        select: { id: true, name: true, email: true, plan: true, createdAt: true },
      }),
      prisma.user.count({ where }),
    ]);
    return { items, total };
  });

  app.delete('/users/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const user = await prisma.user.findUnique({ where: { id }, select: { id: true } });
    if (!user) return reply.status(404).send({ message: 'Account not found' });
    await prisma.$transaction([
      prisma.downloadJob.updateMany({ where: { userId: id }, data: { userId: null } }),
      prisma.user.delete({ where: { id } }),
    ]);
    return reply.status(204).send();
  });
};
