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
      <div className="w-full max-w-xl rounded-xl bg-vortx-dark border border-vortx-gray-light p-6 sm:p-8 elevated">
        <div className="flex justify-between items-start gap-4 border-b border-vortx-gray-light pb-5 mb-5">
          <div>
            <p className="font-mono text-3xs tracking-[0.2em] text-vortx-gray uppercase mb-1">
              Garment Spec Sheet
            </p>
            <h3 className="font-display text-lg sm:text-xl font-black tracking-wide text-vortx-white uppercase">
              {chart.title}
            </h3>
            <p className="text-xs text-vortx-gray font-mono mt-1">{chart.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size guide"
            className="p-1.5 rounded-md text-vortx-gray hover:text-vortx-white hover:bg-vortx-white/10 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-center text-xs font-mono">
            <thead>
              <tr className="border-b border-vortx-gray-light text-vortx-gray uppercase">
                {chart.columns.map((col, idx) => (
                  <th
                    key={col}
                    className={`py-3 px-2.5 font-semibold tracking-wider ${
                      idx === 0 ? 'text-left' : ''
                    }`}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-vortx-gray-light/60">
              {chart.rows.map((row, rowIdx) => (
                <tr
                  key={String(row[0])}
                  className={rowIdx % 2 === 1 ? 'bg-vortx-white/[0.03]' : ''}
                >
                  {row.map((cell, colIdx) => (
                    <td
                      key={colIdx}
                      className={`py-3 px-2.5 ${
                        colIdx === 0
                          ? 'font-bold text-left text-vortx-white'
                          : 'text-vortx-white/85'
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

        <div className="mt-5 p-4 rounded-lg bg-vortx-black/60 border border-vortx-gray-light flex items-start gap-3 text-xs text-vortx-gray leading-relaxed">
          <Info className="w-4 h-4 text-vortx-white flex-shrink-0 mt-0.5" />
          <p>{chart.note}</p>
        </div>
      </div>
    </Modal>
  );
}
