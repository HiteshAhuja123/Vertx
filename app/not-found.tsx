import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center bg-vortx-black text-vortx-white px-5 py-20">
      <div className="text-center max-w-md space-y-6">
        <p className="font-mono text-xs text-vortx-red font-semibold tracking-[0.26em] uppercase">
          Error 404
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-black tracking-tight uppercase">
          Page Not Found
        </h1>
        <p className="text-sm text-vortx-gray leading-relaxed">
          The page or drop you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 h-11 px-6 bg-vortx-white text-vortx-black font-sans text-xs font-bold tracking-[0.16em] uppercase hover:bg-vortx-white/90 transition"
          >
            <span>Explore Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center h-11 px-6 border border-vortx-white/25 text-vortx-white font-sans text-xs font-semibold tracking-[0.16em] uppercase hover:border-vortx-white transition"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
