'use client';

import React from 'react';
import { useStore } from './StoreContext';

export function ProductLoaderOverlay() {
  const { isProductLoading } = useStore();

  if (!isProductLoading) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-canvas/85 backdrop-blur-xs flex flex-col items-center justify-center"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center space-y-3 text-center">
        <div className="w-7 h-7 border-2 border-t-ink border-hairline rounded-full animate-spin" />
        <p className="text-xs font-medium text-ink-secondary">Loading</p>
      </div>
    </div>
  );
}
