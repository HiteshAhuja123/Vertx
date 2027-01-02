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
  const btnWidth = size === 'sm' ? 'w-9' : 'w-11';
  const valWidth = size === 'sm' ? 'w-8 text-xs' : 'w-10 text-sm';

  return (
    <div
      className={`inline-flex items-center rounded-md border border-vortx-gray-light bg-vortx-dark overflow-hidden ${heightClass} ${className}`}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Decrease quantity"
        className={`${btnWidth} h-full flex items-center justify-center text-vortx-gray hover:text-vortx-white hover:bg-vortx-white/8 transition disabled:opacity-30`}
      >
        <Minus className="w-3.5 h-3.5" />
      </button>
      <span
        className={`${valWidth} h-full flex items-center justify-center font-mono font-semibold text-vortx-white select-none`}
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Increase quantity"
        className={`${btnWidth} h-full flex items-center justify-center text-vortx-gray hover:text-vortx-white hover:bg-vortx-white/8 transition disabled:opacity-30`}
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
