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
    <div className="min-h-[75vh] flex items-center justify-center bg-canvas text-ink px-5 py-20">
      <div className="text-center max-w-md space-y-5">
        <p className="text-xs font-medium tracking-[0.08em] uppercase text-accent">Error</p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-ink">
          Something went wrong
        </h1>
        <p className="text-sm text-ink-secondary leading-relaxed">
          An unexpected error occurred. If you were paying for an order, do not pay again — check
          your profile for its status or contact support.
        </p>
        <div className="flex flex-wrap gap-3 justify-center pt-2">
          <button
            type="button"
            onClick={() => unstable_retry()}
            className="h-11 px-6 rounded-lg bg-ink text-surface text-sm font-medium hover:bg-ink/88 transition-colors"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex items-center h-11 px-6 rounded-lg border border-hairline bg-surface text-ink text-sm font-medium hover:border-ink/40 transition-colors"
          >
            Back Home
          </Link>
        </div>
      </div>
    </div>
  );
}
