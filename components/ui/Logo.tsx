import Link from 'next/link';

interface LogoProps {
  size?: 'sm' | 'md';
  tagline?: string;
  className?: string;
}

export function Logo({ size = 'sm', tagline = 'WARRIORS, NOT WATCHERS.', className = '' }: LogoProps) {
  // Brand mark is a flat-red PNG (background removed) — it reads the same in both
  // themes, so only the wordmark below needs to track vortx-white per theme.
  const mark = size === 'md' ? 'h-9 sm:h-10' : 'h-8 sm:h-9';
  const wordmark =
    size === 'md'
      ? 'text-xl sm:text-2xl tracking-[0.25em]'
      : 'text-lg sm:text-xl md:text-2xl tracking-[0.22em] group-hover:tracking-[0.25em]';

  return (
    <Link href="/" className={`group flex items-center gap-2.5 sm:gap-3 ${className}`}>
      <img
        src="/logo-mark.png"
        alt=""
        className={`${mark} w-auto transition-transform duration-300 group-hover:scale-105`}
      />
      <div className="flex flex-col justify-center">
        <span className={`font-display font-extrabold text-vortx-white transition ${wordmark}`}>VORTX</span>
        <span className="text-2xs sm:text-xs font-bold tracking-[0.1em] text-vortx-gray/80 -mt-0.5 whitespace-nowrap">
          {tagline}
        </span>
      </div>
    </Link>
  );
}
