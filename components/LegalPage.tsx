import React from 'react';
import Link from 'next/link';

const POLICY_LINKS = [
  { label: 'Shipping Policy', href: '/shipping-policy' },
  { label: 'Return & Refund Policy', href: '/refund-policy' },
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms & Conditions', href: '/terms' },
];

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
    <div className="bg-canvas min-h-screen text-ink pb-20">
      <section className="border-b border-hairline bg-surface py-12 sm:py-16">
        <div className="vortx-container max-w-5xl space-y-2">
          <p className="font-mono text-2xs font-semibold tracking-[0.22em] uppercase text-ink-secondary">
            VORTX Policies &amp; Legal
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-black uppercase tracking-tight text-ink">
            {title}
          </h1>
          <p className="font-mono text-xs text-ink-secondary uppercase">Last updated: {updated}</p>
        </div>
      </section>

      <div className="vortx-container max-w-5xl pt-10 sm:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <aside className="lg:col-span-3">
            <nav aria-label="Policies" className="lg:sticky lg:top-24 space-y-1">
              <p className="text-xs font-medium text-ink-secondary mb-3 px-3">
                All Policies
              </p>
              {POLICY_LINKS.map((item) => {
                const isCurrent = item.label.toLowerCase() === title.toLowerCase();
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`block py-2 px-3 rounded-md text-sm transition-colors ${
                      isCurrent
                        ? 'bg-muted text-ink font-medium'
                        : 'text-ink-secondary hover:text-ink hover:bg-muted/50'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </aside>

          <article className="lg:col-span-9 space-y-8 text-sm sm:text-[15px] leading-relaxed text-ink-secondary [&_section]:space-y-3 [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-extrabold [&_h2]:uppercase [&_h2]:tracking-wide [&_h2]:text-ink [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-2 [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4">
            {children}
          </article>
        </div>
      </div>
    </div>
  );
}
