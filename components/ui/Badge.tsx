import React from 'react';

type BadgeTone = 'solid' | 'outline' | 'signal' | 'success' | 'muted';

const TONE_CLASSES: Record<BadgeTone, string> = {
  solid: 'bg-vortx-white text-vortx-black border border-vortx-white',
  outline: 'bg-[#09090b]/80 text-white border border-white/25 backdrop-blur-xs',
  signal: 'bg-vortx-red text-white border border-vortx-red',
  success: 'bg-vortx-success/15 text-vortx-success border border-vortx-success/30',
  muted: 'bg-vortx-gray-dark text-vortx-gray border border-vortx-gray-light',
};

interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export function Badge({ children, tone = 'solid', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded font-mono text-3xs font-semibold uppercase tracking-[0.14em] leading-none ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
