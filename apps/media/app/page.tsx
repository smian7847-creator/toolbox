import { HeroSection } from '@/components/landing/hero';
import { FeatureGrid } from '@/components/landing/feature-grid';
import { CallToAction } from '@/components/landing/call-to-action';
import { Navbar } from '@/components/navigation/navbar';
import { Footer } from '@/components/navigation/footer';
import { PlatformAd } from '@/components/ads/platform-ad';
import { MediaSeo } from '@/components/seo/media-seo';
import type { Metadata } from 'next';
import { MEDIA_URL, OG_IMAGE } from '@/lib/seo/site';

const title = 'Free Online Video Downloader – Save Videos as MP4 or MP3';
const description =
  'Paste a link to save a video as MP4 in 720p, 1080p or 4K when available, or keep just the audio as MP3. Free, no software, works on phone and computer.';

export const metadata: Metadata = {
  title: { absolute: `${title} | Media Downloader` },
  description,
  alternates: { canonical: MEDIA_URL },
  openGraph: { url: '/', title, description, images: [OG_IMAGE] },
  twitter: { card: 'summary_large_image', title, description, images: [OG_IMAGE.url] },
};

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* 3D Global Ambient Video Background */}
      <div 
        aria-hidden="true" 
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <video
          autoPlay
          loop
          muted
          playsInline
          className="h-full w-full object-cover"
        >
          <source src="/media/videos/Firstpage.mp4" type="video/mp4" />
        </video>
        {/* Subtle warm wash overlay to preserve light mode text legibility */}
        <div className="absolute inset-0 bg-[#F8FAFC]/20 backdrop-blur-[1px]" />
      </div>

      <Navbar />
      <main className="container mx-auto py-12 space-y-20 relative z-10">
        <HeroSection />
        <PlatformAd slot={8} className="mx-auto max-w-6xl" />
        <FeatureGrid />
        <CallToAction />
        <PlatformAd slot={9} className="mx-auto max-w-6xl" />
        <MediaSeo
          path=""
          name="Video downloader"
          description={description}
          answer="To download a video, copy its link, paste it into the box at the top of this page, choose MP4 video or MP3 audio and the quality, then save the file when it is ready."
          steps={[
            'Copy the link of the video from the site or app you are watching it on.',
            'Paste the link into the box and choose MP4 video or MP3 audio, and the quality you want.',
            'Wait a moment for the file to be prepared, then press download to save it.',
          ]}
        />
      </main>
      <Footer />
    </div>
  );
}
