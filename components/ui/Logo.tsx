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
  tagline = 'For warriors, not watchers.',
  showTagline = false,
  hideTaglineOnMobile = false,
  className = '',
}: LogoProps) {
  const wordmark =
    size === 'md'
      ? 'text-lg sm:text-xl tracking-[0.2em]'
      : 'text-base sm:text-[17px] tracking-[0.18em]';

  return (
    <Link
      href="/"
      className={`group inline-flex items-center gap-2 sm:gap-2.5 min-w-0 flex-shrink-0 ${className}`}
    >
      <Image
        src="/logo-mark.png"
        alt="VORTX mark"
        width={644}
        height={300}
        priority
        style={{ width: 'auto' }}
        className={`${
          size === 'md' ? 'h-7 sm:h-8' : 'h-5 sm:h-6'
        } object-contain flex-shrink-0 transition-opacity duration-200 group-hover:opacity-85`}
      />
      <div className="flex flex-col justify-center leading-none min-w-0">
        <span className={`font-sans font-bold text-ink transition-colors ${wordmark}`}>
          VORTX
        </span>
        {showTagline && (
          <span
            className={`text-[11px] font-normal tracking-[0.02em] text-ink-secondary mt-1 whitespace-nowrap ${
              hideTaglineOnMobile ? 'hidden sm:block' : 'block'
            }`}
          >
            {tagline}
          </span>
        )}
      </div>
    </Link>
  );
}
