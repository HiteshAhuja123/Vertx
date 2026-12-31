import Link from 'next/link';
import Image from 'next/image';

interface LogoProps {
  size?: 'sm' | 'md';
  tagline?: string;
  showTagline?: boolean;
  hideTaglineOnMobile?: boolean;
  className?: string;
}

export function Logo({
  size = 'sm',
  tagline = 'FOR WARRIORS, NOT WATCHERS.',
  showTagline = true,
  hideTaglineOnMobile = false,
  className = '',
}: LogoProps) {
  const markSize = size === 'md' ? 40 : 32;
  const wordmark =
    size === 'md'
      ? 'text-xl sm:text-2xl tracking-[0.26em]'
      : 'text-base sm:text-xl tracking-[0.22em] sm:tracking-[0.24em]';

  return (
    <Link
      href="/"
      className={`group inline-flex items-center gap-2 sm:gap-3 min-w-0 flex-shrink-0 ${className}`}
    >
      <Image
        src="/logo-mark.png"
        alt="VORTX mark"
        width={Math.round(markSize * 1.4)}
        height={markSize}
        priority
        className={`${size === 'md' ? 'h-8 sm:h-9' : 'h-6 sm:h-8'
          } w-auto object-contain flex-shrink-0 transition-transform duration-300 group-hover:scale-105`}
      />
      <div className="flex flex-col justify-center leading-none min-w-0">
        <span className={`font-display font-black text-vortx-white transition-colors ${wordmark}`}>
          VORTX
        </span>
        {showTagline && (
          <span
            className={`font-mono text-[9px] sm:text-3xs font-medium tracking-[0.14em] text-vortx-gray mt-1 whitespace-nowrap ${hideTaglineOnMobile ? 'hidden sm:block' : 'block'
              }`}
          >
            {tagline}
          </span>
        )}
      </div>
    </Link>
  );
}
