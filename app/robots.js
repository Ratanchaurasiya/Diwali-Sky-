import { DEFAULT_SITE_URL } from '@/config/routeMeta';

export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: `${DEFAULT_SITE_URL}/sitemap.xml`,
  };
}
