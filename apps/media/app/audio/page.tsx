import type { Metadata } from 'next';
import { MEDIA_URL, OG_IMAGE } from '@/lib/seo/site';
import { MediaSeo } from '@/components/seo/media-seo';
import { AudioDownloaderClient } from './audio-client';

const title = 'Video to MP3 Converter Online Free – Extract Audio from a Link';
const description =
  'Paste a video link and save the sound as MP3 (320 or 192 kbps), M4A or FLAC. Free, no software to install, works on phone and computer.';

export const metadata: Metadata = {
  title: { absolute: `${title} | Media Downloader` },
  description,
  alternates: { canonical: '/audio' },
  openGraph: { url: '/audio', title, description, images: [OG_IMAGE] },
  twitter: { card: 'summary_large_image', title, description, images: [OG_IMAGE.url] },
};

export default function AudioDownloaderPage() {
  return (
    <AudioDownloaderClient
      help={
        <MediaSeo
          path="/audio"
          name="Audio downloader"
          description={description}
          answer="To turn a video into MP3, paste the video link, choose MP3 320 kbps, MP3 192 kbps, M4A or FLAC, and download the audio file when it is ready."
          steps={[
          'Copy the link of the video or song and paste it into the box.',
          'Choose the audio format: MP3 320 kbps, MP3 192 kbps, M4A or FLAC.',
          'Wait for the conversion to finish and download the audio file.',
          ]}
        />
      }
    />
  );
}
