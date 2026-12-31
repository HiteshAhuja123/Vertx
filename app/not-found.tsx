import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center bg-canvas text-ink px-5 py-20">
      <div className="text-center max-w-md space-y-5">
        <p className="text-xs font-medium tracking-[0.08em] uppercase text-ink-secondary">404</p>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-ink">
          Page not found
        </h1>
        <p className="text-sm text-ink-secondary leading-relaxed">
          The page or product you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 h-11 px-6 rounded-lg bg-ink text-surface text-sm font-medium hover:bg-ink/88 transition-colors"
          >
            <span>Shop Collection</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center h-11 px-6 rounded-lg border border-hairline bg-surface text-ink text-sm font-medium hover:border-ink/40 transition-colors"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
