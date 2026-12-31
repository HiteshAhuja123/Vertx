import React from 'react';
import { Metadata } from 'next';
import { fetchSupabaseProducts } from '@/lib/supabase';
import { BUSINESS } from '@/lib/business';
import ProductClient from './ProductClient';
import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const products = await fetchSupabaseProducts();
  const product = products.find((p: { slug: string }) => p.slug === slug);

  if (!product) {
    return {
      title: 'Product Not Found',
      description: 'The requested activewear piece could not be found.',
    };
  }

  return {
    title: product.name,
    description: product.description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title: `${product.name} | VORTX`,
      description: product.description,
      url: `${BUSINESS.siteUrl}/product/${product.slug}`,
      type: 'website',
      images: [
        {
          url: product.images?.[0] || '/images/site/hero.jpg',
          width: 800,
          height: 1000,
          alt: product.name,
        },
      ],
    },
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const products = await fetchSupabaseProducts();
  const product = products.find((p: { slug: string }) => p.slug === slug);

  if (!product) {
    notFound();
  }

  const productSchemaJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.images || [],
    description: product.description,
    brand: {
      '@type': 'Brand',
      name: BUSINESS.brand,
    },
    sku: product.variants?.[0]?.sku || `VX-${product.slug.toUpperCase()}`,
    offers: {
      '@type': 'Offer',
      url: `${BUSINESS.siteUrl}/product/${product.slug}`,
      priceCurrency: 'INR',
      price: product.price,
      itemCondition: 'https://schema.org/NewCondition',
      availability: product.variants?.some((v: { stock: number }) => v.stock > 0)
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      seller: {
        '@type': 'Organization',
        name: BUSINESS.brand,
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productSchemaJsonLd).replace(/</g, '\\u003c'),
        }}
      />

      <ProductClient key={product.slug} initialProduct={product} />
    </>
  );
}
