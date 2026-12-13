import type { Metadata } from 'next';
import { MEDIA_URL, OG_IMAGE } from '@/lib/seo/site';
import { MediaSeo } from '@/components/seo/media-seo';
import { AlbumDownloaderClient } from './album-client';

const title = 'Playlist and Album Downloader Online Free – Save Every Track';
const description =
  'Paste a playlist or album link and save all tracks at once as audio or video. Free, no software to install, works on phone and computer.';

export const metadata: Metadata = {
  title: { absolute: `${title} | Media Downloader` },
  description,
  alternates: { canonical: '/album' },
  openGraph: { url: '/album', title, description, images: [OG_IMAGE] },
  twitter: { card: 'summary_large_image', title, description, images: [OG_IMAGE.url] },
};

export default function AlbumDownloaderPage() {
  return (
    <AlbumDownloaderClient
      help={
        <MediaSeo
          path="/album"
          name="Playlist downloader"
          description={description}
          answer="To download a whole playlist or album, paste its link, pick the format, and the downloader saves every track and packs them into one ZIP file."
          steps={[
          'Copy the link of the playlist or album and paste it into the box.',
          'Choose the format for the tracks.',
          'Wait while every track is saved, then download them all in one ZIP file.',
          ]}
        />
      }
    />
  );
}
