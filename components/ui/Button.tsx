'use client';

import React from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-vortx-white text-vortx-black border border-vortx-white hover:opacity-90 active:scale-[0.99]',
  secondary:
    'bg-vortx-gray-dark text-vortx-white border border-vortx-gray-light hover:border-vortx-white/45 active:scale-[0.99]',
  outline:
    'bg-transparent text-vortx-white border border-vortx-white/30 hover:border-vortx-white hover:bg-vortx-white hover:text-vortx-black active:scale-[0.99]',
  ghost:
    'bg-transparent text-vortx-gray border border-transparent hover:text-vortx-white hover:bg-vortx-white/5',
  danger:
    'bg-vortx-red/10 text-vortx-red border border-vortx-red/30 hover:bg-vortx-red hover:text-white',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-2xs tracking-[0.14em] rounded-md',
  md: 'h-11 px-6 text-xs tracking-[0.14em] rounded-md',
  lg: 'h-12 sm:h-13 px-7 sm:px-8 text-xs sm:text-[13px] tracking-[0.16em] rounded-md',
};

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2 font-sans font-bold uppercase transition-all duration-200 disabled:opacity-45 disabled:pointer-events-none select-none';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  className = '',
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
      {children}
    </button>
  );
}

export interface ButtonLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export function ButtonLink({
  href,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </Link>
  );
}
