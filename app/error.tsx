'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[75vh] flex items-center justify-center bg-vortx-black text-vortx-white px-5 py-20">
      <div className="text-center max-w-md space-y-6">
        <p className="font-mono text-xs text-vortx-red font-semibold tracking-[0.24em] uppercase">
          Unexpected Error
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight uppercase">
          Something Went Wrong
        </h1>
        <p className="text-sm text-vortx-gray leading-relaxed">
          An unexpected error occurred. If you were paying for an order, do not pay again — check your profile for its status or contact support.
        </p>
        <div className="flex flex-wrap gap-3 justify-center pt-2">
          <button
            type="button"
            onClick={() => unstable_retry()}
            className="h-11 px-6 bg-vortx-white text-vortx-black font-sans text-xs font-bold tracking-[0.16em] uppercase hover:bg-vortx-white/90 transition"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex items-center h-11 px-6 border border-vortx-white/25 text-vortx-white font-sans text-xs font-semibold tracking-[0.16em] uppercase hover:border-vortx-white transition"
          >
            Back Home
          </Link>
        </div>
      </div>
    </div>
  );
}
