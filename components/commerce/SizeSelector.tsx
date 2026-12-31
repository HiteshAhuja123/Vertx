'use client';

import React from 'react';
import { Ruler } from 'lucide-react';

interface SizeOption {
  size: string;
  available: boolean;
  stock?: number;
}

interface SizeSelectorProps {
  options: SizeOption[];
  selected: string;
  onSelect: (size: string) => void;
  onOpenSizeGuide?: () => void;
  allowOutOfStock?: boolean;
}

export function SizeSelector({
  options,
  selected,
  onSelect,
  onOpenSizeGuide,
  allowOutOfStock = false,
}: SizeSelectorProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="font-mono text-2xs font-semibold tracking-[0.18em] text-vortx-gray uppercase">
          Size {selected ? <span className="text-vortx-white ml-1">— {selected}</span> : null}
        </span>
        {onOpenSizeGuide && (
          <button
            type="button"
            onClick={onOpenSizeGuide}
            className="inline-flex items-center gap-1.5 text-xs font-sans font-medium text-vortx-gray hover:text-vortx-white transition-colors underline underline-offset-4 decoration-vortx-white/25 hover:decoration-vortx-white"
          >
            <Ruler className="w-3.5 h-3.5" />
            <span>Size Guide</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Select size">
        {options.map((opt) => {
          const isSelected = selected === opt.size;
          const isDisabled = !opt.available && !allowOutOfStock;
          return (
            <button
              key={opt.size}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-disabled={isDisabled}
              onClick={() => onSelect(opt.size)}
              className={`relative h-12 border font-mono text-xs font-semibold tracking-wider transition-all duration-150 flex items-center justify-center ${
                isSelected
                  ? 'border-vortx-white bg-vortx-white text-vortx-black'
                  : isDisabled
                  ? 'border-vortx-white/10 text-vortx-gray/40 bg-vortx-dark/40 line-through'
                  : 'border-vortx-white/15 bg-vortx-dark/60 text-vortx-white hover:border-vortx-white/60'
              }`}
            >
              {opt.size}
            </button>
          );
        })}
      </div>
    </div>
  );
}
