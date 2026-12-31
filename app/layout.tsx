import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Work_Sans, Archivo, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/components/StoreContext';
import { MotionProvider } from '@/components/ui/Motion';
import { ProductLoaderOverlay } from '@/components/ProductLoaderOverlay';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { BUSINESS } from '@/lib/business';

const workSans = Work_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-worksans',
  display: 'swap',
});

const archivo = Archivo({
  subsets: ['latin'],
  weight: ['700', '800', '900'],
  variable: '--font-archivo',
  display: 'swap',
});

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plexmono',
  display: 'swap',
});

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
      className={`h-full scroll-smooth ${workSans.variable} ${archivo.variable} ${plexMono.variable}`}
    >
      <body className="min-h-screen bg-vortx-black text-vortx-white flex flex-col antialiased font-sans">
        <MotionProvider>
          <StoreProvider>
            <ProductLoaderOverlay />
            <Suspense
              fallback={
                <div className="h-[72px] bg-vortx-black border-b border-vortx-white/10 w-full" />
              }
            >
              <Navbar />
            </Suspense>
            <main className="flex-grow flex flex-col">{children}</main>
            <Footer />
          </StoreProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
