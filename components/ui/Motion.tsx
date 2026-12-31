'use client';

import React from 'react';
import { MotionConfig, motion, type HTMLMotionProps } from 'framer-motion';

export const VORTX_EASE = [0.22, 1, 0.36, 1] as const;

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

interface FadeInProps extends HTMLMotionProps<'div'> {
  delay?: number;
  duration?: number;
  y?: number;
  once?: boolean;
}

export function FadeIn({
  children,
  delay = 0,
  duration = 0.45,
  y = 14,
  once = true,
  className = '',
  ...props
}: FadeInProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: '-20px' }}
      transition={{ duration, delay, ease: VORTX_EASE }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}
