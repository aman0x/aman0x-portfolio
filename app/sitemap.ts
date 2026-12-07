import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: 'https://aman0x.com', changeFrequency: 'monthly', priority: 1 },
  ];
}
