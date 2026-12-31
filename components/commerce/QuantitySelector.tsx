'use client';

import React from 'react';
import { Minus, Plus } from 'lucide-react';

interface QuantitySelectorProps {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  size?: 'sm' | 'md';
  className?: string;
}

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 99,
  size = 'md',
  className = '',
}: QuantitySelectorProps) {
  const heightClass = size === 'sm' ? 'h-9' : 'h-12';
  const btnWidth = size === 'sm' ? 'w-8' : 'w-10';
  const valWidth = size === 'sm' ? 'w-8 text-xs' : 'w-9 text-sm';

  return (
    <div
      className={`inline-flex items-center rounded-lg border border-hairline bg-surface overflow-hidden ${heightClass} ${className}`}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Decrease quantity"
        className={`${btnWidth} h-full flex items-center justify-center text-ink-secondary hover:text-ink hover:bg-muted/70 transition-colors disabled:opacity-30`}
      >
        <Minus className="w-3.5 h-3.5" />
      </button>
      <span
        className={`${valWidth} h-full flex items-center justify-center font-medium tabular-nums text-ink select-none`}
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Increase quantity"
        className={`${btnWidth} h-full flex items-center justify-center text-ink-secondary hover:text-ink hover:bg-muted/70 transition-colors disabled:opacity-30`}
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
