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
    <div className="min-h-[70vh] flex items-center justify-center bg-vortx-black text-vortx-white px-5">
      <div className="text-center max-w-md space-y-5">
        <h1 className="font-display text-3xl font-extrabold tracking-wide uppercase">Something went wrong</h1>
        <p className="text-sm text-vortx-gray">
          An unexpected error occurred. If you were paying for an order, do not pay again — check your profile
          for its status or contact support.
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => unstable_retry()}
            className="px-6 py-3 bg-vortx-white text-vortx-black text-xs font-bold tracking-widest"
          >
            TRY AGAIN
          </button>
          <Link href="/" className="px-6 py-3 border border-vortx-white/30 text-xs font-bold tracking-widest">
            HOME
          </Link>
        </div>
      </div>
    </div>
  );
}
