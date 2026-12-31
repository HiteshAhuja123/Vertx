'use client';

import React from 'react';
import { X, Info } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { getSizeChartForProduct } from '@/lib/sizeCharts';

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
  productName: string;
  productSlug?: string;
}

export function SizeGuideModal({
  open,
  onClose,
  productName,
  productSlug = '',
}: SizeGuideModalProps) {
  const chart = getSizeChartForProduct(productName, productSlug);

  return (
    <Modal open={open} onClose={onClose}>
      <div className="w-full max-w-xl rounded-xl bg-surface border border-hairline p-6 sm:p-8 elevated">
        <div className="flex justify-between items-start gap-4 border-b border-hairline pb-4 mb-5">
          <div>
            <p className="text-xs font-medium text-ink-secondary mb-1">Garment Measurements</p>
            <h3 className="text-lg sm:text-xl font-semibold text-ink">{chart.title}</h3>
            <p className="text-xs text-ink-secondary mt-0.5">{chart.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="p-1.5 rounded-md text-ink-secondary hover:text-ink hover:bg-muted transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-center text-xs tabular-nums">
            <thead>
              <tr className="border-b border-hairline text-ink-secondary">
                {chart.columns.map((col, idx) => (
                  <th
                    key={col}
                    className={`py-3 px-2.5 font-medium ${idx === 0 ? 'text-left' : ''}`}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline/70">
              {chart.rows.map((row, rowIdx) => (
                <tr key={String(row[0])} className={rowIdx % 2 === 1 ? 'bg-canvas/70' : ''}>
                  {row.map((cell, colIdx) => (
                    <td
                      key={colIdx}
                      className={`py-3 px-2.5 ${
                        colIdx === 0 ? 'font-semibold text-left text-ink' : 'text-ink-secondary'
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 p-4 rounded-lg bg-canvas border border-hairline flex items-start gap-3 text-xs text-ink-secondary leading-relaxed">
          <Info className="w-4 h-4 text-ink flex-shrink-0 mt-0.5" />
          <p>{chart.note}</p>
        </div>
      </div>
    </Modal>
  );
}
