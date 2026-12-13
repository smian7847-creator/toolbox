/**
 * Public addresses, set at build time from PUBLIC_URL in docker-compose.
 * Search engines need full addresses for canonical links and sitemaps.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost').replace(/\/+$/, '');

/** This app is served under /media. */
export const MEDIA_URL = `${SITE_URL}/media`;

export const BRAND = 'Media Downloader';

export interface Faq {
  q: string;
  a: string;
}

/** Facts true for every page of the downloader; answer engines quote these. */
export const MEDIA_FAQS: Faq[] = [
  {
    q: 'Is the media downloader free?',
    a: 'Yes. You can save videos and audio for free, without installing any software.',
  },
  {
    q: 'Which sites does it work with?',
    a: 'It works with public links from most popular video and music sites. Private, members-only and DRM-protected videos cannot be downloaded.',
  },
  {
    q: 'Which formats can I download?',
    a: 'Video is saved as MP4 in the qualities the source offers, such as 720p, 1080p and 4K when available. Audio can be saved as MP3 (320 or 192 kbps), M4A or lossless FLAC.',
  },
  {
    q: 'Does it work on my phone?',
    a: 'Yes. It runs in the browser on Android, iPhone, tablets and computers.',
  },
  {
    q: 'How long are downloads kept?',
    a: 'Finished files are removed from the server 24 hours after they are made, so save your file soon after it is ready.',
  },
  {
    q: 'Can I download anything I find online?',
    a: 'Only save media you own or have permission to download, and follow the rules of the site it comes from.',
  },
];

/** Share picture for every media page (app/og.png/route.tsx). */
export const OG_IMAGE = {
  url: `${MEDIA_URL}/og.png`,
  width: 1200,
  height: 630,
  alt: 'Media Downloader: save videos as MP4 or MP3',
};
