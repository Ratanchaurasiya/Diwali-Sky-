import { DEFAULT_SITE_URL } from '@/config/routeMeta';

export default function sitemap() {
  const lastModified = new Date('2026-12-16');

  return [
    {
      url: `${DEFAULT_SITE_URL}/`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${DEFAULT_SITE_URL}/about`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${DEFAULT_SITE_URL}/highlights`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${DEFAULT_SITE_URL}/videos`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${DEFAULT_SITE_URL}/floor-plans`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${DEFAULT_SITE_URL}/location`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${DEFAULT_SITE_URL}/gallery`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${DEFAULT_SITE_URL}/contact`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
  ];
}
