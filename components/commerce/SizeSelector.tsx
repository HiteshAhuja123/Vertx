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
        <span className="text-xs font-medium text-ink-secondary">
          Size {selected ? <span className="text-ink font-semibold ml-1">{selected}</span> : null}
        </span>
        {onOpenSizeGuide && (
          <button
            type="button"
            onClick={onOpenSizeGuide}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink transition-colors underline underline-offset-4 decoration-hairline hover:decoration-ink"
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
              className={`relative h-11 rounded-lg border text-sm font-medium transition-all duration-150 flex items-center justify-center ${
                isSelected
                  ? 'border-ink bg-ink text-surface'
                  : isDisabled
                  ? 'border-hairline text-ink-secondary/45 bg-muted/50 line-through'
                  : 'border-hairline bg-surface text-ink hover:border-ink/45'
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
