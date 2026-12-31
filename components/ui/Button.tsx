'use client';

import React from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
  'bg-ink text-surface border border-ink hover:bg-ink/88 active:scale-[0.99]',
  secondary:
  'bg-surface text-ink border border-hairline hover:border-ink/35 hover:bg-muted/60 active:scale-[0.99]',
  outline:
  'bg-transparent text-ink border border-ink/25 hover:border-ink hover:bg-ink hover:text-surface active:scale-[0.99]',
  ghost:
  'bg-transparent text-ink-secondary border border-transparent hover:text-ink hover:bg-muted/70',
  danger:
  'bg-accent/8 text-accent border border-accent/25 hover:bg-accent hover:text-white',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-xs rounded-md',
  md: 'h-11 px-5 text-sm rounded-lg',
  lg: 'h-12 px-6 sm:px-7 text-sm rounded-lg',
};

const BASE_CLASSES =
'inline-flex items-center justify-center gap-2 font-sans font-medium tracking-[-0.005em] transition-all duration-200 disabled:opacity-45 disabled:pointer-events-none select-none';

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
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''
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
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''
        } ${className}`}
      {...props}
    >
      {children}
    </Link>
  );
}
