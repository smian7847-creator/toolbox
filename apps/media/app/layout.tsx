import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';
import { PageViewTracker } from '@/lib/platform-events';
import { MEDIA_URL, OG_IMAGE } from '@/lib/seo/site';

export const metadata: Metadata = {
  // Full public address of /media; relative canonical and share links resolve against it.
  metadataBase: new URL(MEDIA_URL),
  title: {
    template: '%s | Media Downloader',
    default: 'Free Online Video Downloader – Save Videos as MP4 or MP3 | Media Downloader',
  },
  description:
    'Save videos as MP4 or extract the audio as MP3 from a public link, including whole playlists. Free, no software to install, works on phone and computer.',
  openGraph: {
    siteName: 'Media Downloader by ToolBox',
    type: 'website',
    images: [OG_IMAGE],
  },
  twitter: { card: 'summary_large_image', images: [OG_IMAGE.url] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <div className="border-b border-zinc-800 bg-zinc-950 px-4 py-1.5 text-xs text-zinc-400">
          <div className="mx-auto flex max-w-7xl items-center justify-between">
            <a href="/" className="font-semibold text-zinc-100 hover:text-white">
              ToolBox
            </a>
            <div className="flex items-center gap-4">
              <a href="/docs" className="hover:text-zinc-100">Docs &amp; PDF</a>
              <a href="/media" className="font-medium text-white">Media Downloader</a>
              <a href="/qr" className="hover:text-zinc-100">QR Forge</a>
            </div>
          </div>
        </div>
        <Providers>{children}</Providers>
        <PageViewTracker project="media" />
      </body>
    </html>
  );
}
