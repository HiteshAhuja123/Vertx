'use client';

import React, { Suspense, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { Toaster } from 'sonner';
import { useStore } from '@/components/StoreContext';
import { SmoothScroll } from '@/components/ui/SmoothScroll';
import { ProductLoaderOverlay } from '@/components/ProductLoaderOverlay';
import { CartDrawer } from '@/components/commerce/CartDrawer';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const emptySubscribe = () => () => {};

export function StoreChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme } = useStore();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const effectiveTheme = mounted ? theme : 'dark';
  const isCountdown = pathname === '/coming-soon';

  return (
    <>
      <SmoothScroll />
      <Toaster
        theme={effectiveTheme}
        position="bottom-right"
        offset={20}
        toastOptions={{
          style: {
            background: 'var(--vortx-dark)',
            color: 'var(--vortx-white)',
            border: '1px solid var(--vortx-gray-light)',
            fontFamily: 'var(--font-sans)',
            fontSize: '13px',
          },
        }}
      />

      {isCountdown ? (
        <main className="flex-grow flex flex-col">{children}</main>
      ) : (
        <>
          <ProductLoaderOverlay />
          <Suspense
            fallback={
              <div className="h-[68px] sm:h-[72px] bg-vortx-black border-b border-vortx-gray-light w-full" />
            }
          >
            <Navbar />
          </Suspense>
          <main className="flex-grow flex flex-col">{children}</main>
          <Footer />
          <CartDrawer />
        </>
      )}
    </>
  );
}
