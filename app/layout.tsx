import { Suspense } from 'react';
import type { Metadata } from 'next';
import './fonts.css';
import './globals.css';
import { StoreProvider } from '@/components/StoreContext';
import { MotionProvider } from '@/components/ui/Motion';
import { ProductLoaderOverlay } from '@/components/ProductLoaderOverlay';
import { CartDrawer } from '@/components/commerce/CartDrawer';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { BUSINESS } from '@/lib/business';

export const metadata: Metadata = {
  title: {
    default: 'VORTX | FOR WARRIORS, NOT WATCHERS.',
    template: '%s | VORTX',
  },
  description:
    'Ultra-premium activewear engineered for the hybrid athlete. Built for strength training, running, and disciplined movement.',
  keywords: [
    'VORTX',
    'activewear',
    'hybrid athlete',
    'performance apparel',
    'oversized gym tee',
    'training joggers',
    'cut sleeve tank',
    '2-in-1 shorts',
    'technical sportswear India',
  ],
  metadataBase: new URL(BUSINESS.siteUrl),
  openGraph: {
    title: 'VORTX | FOR WARRIORS, NOT WATCHERS.',
    description:
      'Ultra-premium activewear engineered for the hybrid athlete. Train hard. Wear VORTX.',
    type: 'website',
    url: BUSINESS.siteUrl,
    siteName: 'VORTX',
    images: [
      {
        url: '/images/site/hero.jpg',
        width: 1200,
        height: 630,
        alt: 'VORTX Hybrid Performance Activewear',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VORTX | FOR WARRIORS, NOT WATCHERS.',
    description: 'Ultra-premium activewear engineered for the hybrid athlete.',
    images: ['/images/site/hero.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
  authors: [{ name: 'Hitesh Ahuja', url: 'https://hitesh-portfolio-website.vercel.app/' }],
  creator: 'Hitesh Ahuja',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full scroll-smooth"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body
        className="min-h-screen bg-vortx-black text-vortx-white flex flex-col antialiased font-sans"
        suppressHydrationWarning
      >
        <MotionProvider>
          <StoreProvider>
            <ProductLoaderOverlay />
            <Suspense
              fallback={
                <div className="h-[68px] sm:h-[72px] bg-vortx-black border-b border-vortx-white/10 w-full" />
              }
            >
              <Navbar />
            </Suspense>
            <main className="flex-grow flex flex-col">{children}</main>
            <Footer />
            <CartDrawer />
          </StoreProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
