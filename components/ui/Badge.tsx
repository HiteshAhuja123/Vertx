import React from 'react';

type BadgeTone = 'solid' | 'outline' | 'signal' | 'success' | 'muted';

const TONE_CLASSES: Record<BadgeTone, string> = {
  solid: 'bg-surface/92 text-ink border border-hairline/80',
  outline: 'bg-ink/82 text-white border border-white/15',
  signal: 'bg-accent text-white border border-accent',
  success: 'bg-vortx-success/10 text-vortx-success border border-vortx-success/25',
  muted: 'bg-muted text-ink-secondary border border-hairline',
};

interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export function Badge({ children, tone = 'solid', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-sans text-[11px] font-medium tracking-[0.02em] leading-none ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
