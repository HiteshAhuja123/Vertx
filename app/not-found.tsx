import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-vortx-black text-vortx-white px-5">
      <div className="text-center max-w-md space-y-5">
        <p className="font-mono text-xs text-vortx-gray tracking-widest">404</p>
        <h1 className="font-display text-3xl font-extrabold tracking-wide uppercase">Page not found</h1>
        <p className="text-sm text-vortx-gray">The page you are looking for does not exist or has moved.</p>
        <Link href="/shop" className="inline-block px-6 py-3 bg-vortx-white text-vortx-black text-xs font-bold tracking-widest">
          BACK TO SHOP
        </Link>
      </div>
    </div>
  );
}
