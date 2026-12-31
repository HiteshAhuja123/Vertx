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
    <div className="bg-vortx-black min-h-screen text-vortx-white pb-20">
      <section className="border-b border-vortx-white/10 bg-vortx-dark/40 py-12 sm:py-16">
        <div className="vortx-container max-w-5xl space-y-2.5">
          <p className="font-mono text-2xs uppercase tracking-[0.22em] text-vortx-gray">
            VORTX Policies &amp; Legal
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight uppercase text-vortx-white">
            {title}
          </h1>
          <p className="font-mono text-xs text-vortx-gray uppercase">
            Last Updated: {updated}
          </p>
        </div>
      </section>

      <div className="vortx-container max-w-5xl pt-10 sm:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <aside className="lg:col-span-3">
            <nav aria-label="Policies" className="lg:sticky lg:top-28 space-y-1">
              <p className="font-mono text-3xs uppercase tracking-[0.2em] text-vortx-gray mb-3">
                All Policies
              </p>
              {POLICY_LINKS.map((item) => {
                const isCurrent = item.label.toLowerCase() === title.toLowerCase();
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`block py-2.5 pl-3 border-l-2 text-xs font-medium tracking-wide transition ${
                      isCurrent
                        ? 'border-vortx-red text-vortx-white font-semibold bg-vortx-white/5'
                        : 'border-vortx-white/10 text-vortx-gray hover:text-vortx-white hover:border-vortx-white/30'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </aside>

          <article className="lg:col-span-9 space-y-8 text-sm sm:text-base leading-relaxed text-vortx-gray [&_section]:space-y-3 [&_h2]:font-display [&_h2]:text-lg [&_h2]:font-extrabold [&_h2]:tracking-wide [&_h2]:text-vortx-white [&_h2]:uppercase [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-2 [&_a]:text-vortx-white [&_a]:underline [&_a]:underline-offset-4">
            {children}
          </article>
        </div>
      </div>
    </div>
  );
}
