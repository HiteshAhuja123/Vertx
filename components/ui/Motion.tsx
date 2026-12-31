'use client';

import React from 'react';
import { MotionConfig } from 'framer-motion';

export const VORTX_EASE = [0.22, 1, 0.36, 1] as const;

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

interface FadeInProps extends React.HTMLAttributes<HTMLDivElement> {
  delay?: number;
  duration?: number;
  y?: number;
  once?: boolean;
}

/**
 * Safe editorial reveal container.
 * Never traps critical e-commerce headlines or products at opacity: 0 during SSR,
 * Next.js dev HMR, or reduced-motion settings.
 */
export function FadeIn({
  children,
  className = '',
  ...props
}: FadeInProps) {
  return (
    <div className={className} {...props}>
      {children}
    </div>
  );
}
