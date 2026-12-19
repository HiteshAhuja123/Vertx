import { MetadataRoute } from 'next';
import { fetchSupabaseProducts } from '@/lib/supabase';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://vortx.fit';
  
  // Static pages
  const staticRoutes = ['', '/shop', '/about', '/privacy', '/terms', '/refund-policy', '/shipping-policy'].map(route => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: route === '' ? 1.0 : 0.8,
  }));
  
  // Dynamic products list
  const dbProducts = await fetchSupabaseProducts();
  const products = dbProducts.map(prod => ({
    url: `${baseUrl}/product/${prod.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.6,
  }));
  
  return [...staticRoutes, ...products];
}
