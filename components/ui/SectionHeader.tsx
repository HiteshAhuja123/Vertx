import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: {
    label: string;
    href: string;
  };
  align?: 'left' | 'center';
  className?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  action,
  align = 'left',
  className = '',
}: SectionHeaderProps) {
  if (align === 'center') {
    return (
      <div className={`text-center max-w-2xl mx-auto space-y-3 ${className}`}>
        {eyebrow && (
          <p className="font-mono text-2xs font-medium tracking-[0.22em] text-vortx-gray uppercase">
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-vortx-white uppercase leading-[1.02]">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm sm:text-base text-vortx-gray leading-relaxed">{subtitle}</p>
        )}
      </div>
    );
  }

  return (
    <div className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-5 ${className}`}>
      <div className="space-y-2 max-w-2xl">
        {eyebrow && (
          <p className="font-mono text-2xs font-medium tracking-[0.22em] text-vortx-gray uppercase">
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-2xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-vortx-white uppercase leading-[1.02]">
          {title}
        </h2>
        {subtitle && <p className="text-sm text-vortx-gray leading-relaxed">{subtitle}</p>}
      </div>

      {action && (
        <Link
          href={action.href}
          className="group inline-flex items-center gap-2 text-xs font-sans font-semibold tracking-[0.16em] text-vortx-white uppercase pb-1 border-b border-vortx-white/30 hover:border-vortx-white transition-colors self-start sm:self-auto flex-shrink-0"
        >
          <span>{action.label}</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}

