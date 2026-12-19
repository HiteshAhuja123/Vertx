import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api/', '/checkout', '/profile', '/auth'],
    },
    sitemap: 'https://vortx.fit/sitemap.xml',
  };
}
