import type { MetadataRoute } from 'next';
import { MEDIA_URL } from '@/lib/seo/site';

export const dynamic = 'force-static';

/** Served at /media/sitemap.xml and listed in the root sitemap index. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: MEDIA_URL, changeFrequency: 'weekly', priority: 1 },
    { url: `${MEDIA_URL}/audio`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${MEDIA_URL}/album`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${MEDIA_URL}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${MEDIA_URL}/terms`, changeFrequency: 'yearly', priority: 0.2 },
  ];
}
