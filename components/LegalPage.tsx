import React from 'react';

export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <div className="py-12 sm:py-20 bg-vortx-black min-h-screen text-vortx-white">
      <div className="max-w-3xl mx-auto px-5 sm:px-8">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-wide mb-2 uppercase">{title}</h1>
        <p className="text-xs font-mono text-vortx-gray mb-10">LAST UPDATED: {updated}</p>
        <div className="space-y-8 text-sm leading-relaxed text-vortx-gray [&_h2]:font-display [&_h2]:text-base [&_h2]:font-extrabold [&_h2]:tracking-wider [&_h2]:text-vortx-white [&_h2]:uppercase [&_h2]:mb-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_a]:text-vortx-white [&_a]:underline">
          {children}
        </div>
      </div>
    </div>
  );
}
