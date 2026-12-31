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
      <div className={`text-center max-w-xl mx-auto space-y-2.5 ${className}`}>
        {eyebrow && (
          <p className="text-xs font-medium tracking-[0.08em] uppercase text-ink-secondary">
            {eyebrow}
          </p>
        )}
        <h2 className="text-2xl sm:text-3xl lg:text-[2rem] font-semibold tracking-[-0.02em] text-ink leading-[1.15]">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm sm:text-[15px] text-ink-secondary leading-relaxed">{subtitle}</p>
        )}
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 ${className}`}
    >
      <div className="space-y-1.5 max-w-xl">
        {eyebrow && (
          <p className="text-xs font-medium tracking-[0.08em] uppercase text-ink-secondary">
            {eyebrow}
          </p>
        )}
        <h2 className="text-2xl sm:text-3xl lg:text-[2rem] font-semibold tracking-[-0.02em] text-ink leading-[1.15]">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm sm:text-[15px] text-ink-secondary leading-relaxed">{subtitle}</p>
        )}
      </div>

      {action && (
        <Link
          href={action.href}
          className="group inline-flex items-center gap-1.5 text-sm font-medium text-ink pb-0.5 border-b border-ink/25 hover:border-ink transition-colors self-start sm:self-auto flex-shrink-0"
        >
          <span>{action.label}</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
