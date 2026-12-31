'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Instagram, Mail, Check } from 'lucide-react';
import { BUSINESS } from '@/lib/business';
import { Logo } from '@/components/ui/Logo';
import { CreatorCredit } from '@/components/ui/CreatorCredit';

export default function Footer() {
  const [emailInput, setEmailInput] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [subscribeError, setSubscribeError] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || subscribing) return;
    setSubscribing(true);
    setSubscribeError('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'newsletter', email: emailInput }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not subscribe.');
      setIsSubscribed(true);
      setEmailInput('');
    } catch (err) {
      setSubscribeError(err instanceof Error ? err.message : 'Could not subscribe.');
    } finally {
      setSubscribing(false);
    }
  };

  const footerLinks = {
    shop: [
      { label: 'Shop All', href: '/shop' },
      { label: 'New Arrivals', href: '/shop?filter=new' },
      { label: 'Best Sellers', href: '/shop?filter=best' },
      { label: 'Pre-Orders', href: '/shop?filter=preorder' },
    ],
    support: [
      { label: 'Track Order', href: '/profile#orders' },
      { label: 'About VORTX', href: '/about' },
      { label: 'Size Guide & FAQs', href: '/about#size-guide' },
      { label: 'Contact Support', href: '/about#contact' },
    ],
    legal: [
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms & Conditions', href: '/terms' },
      { label: 'Returns & Refunds', href: '/refund-policy' },
      { label: 'Shipping Policy', href: '/shipping-policy' },
    ],
  };

  return (
    <footer className="bg-surface border-t border-hairline text-ink font-sans mt-auto">
      <div className="vortx-container py-14 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-hairline">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-4">
            <Logo size="md" showTagline tagline="For warriors, not watchers." />
            <p className="text-sm text-ink-secondary leading-relaxed max-w-xs">
              Ultra-premium activewear engineered for the hybrid athlete. Built for strength training, running, and disciplined movement.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="VORTX on Instagram"
                className="w-9 h-9 rounded-lg border border-hairline flex items-center justify-center text-ink-secondary hover:text-ink hover:border-ink/30 transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={`mailto:${BUSINESS.supportEmail}`}
                aria-label="Email VORTX support"
                className="w-9 h-9 rounded-lg border border-hairline flex items-center justify-center text-ink-secondary hover:text-ink hover:border-ink/30 transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Shop */}
          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-ink">
              Shop
            </h3>
            <ul className="space-y-2.5 text-sm">
              {footerLinks.shop.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-ink-secondary hover:text-ink transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-ink">
              Support
            </h3>
            <ul className="space-y-2.5 text-sm">
              {footerLinks.support.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-ink-secondary hover:text-ink transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-3.5">
            <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-ink">
              Newsletter
            </h3>
            <p className="text-sm text-ink-secondary leading-relaxed max-w-sm">
              Early access to new drops and restocks. First-order subscribers receive 10% off with{' '}
              <span className="font-medium text-ink">WELCOME10</span>.
            </p>
            {isSubscribed ? (
              <div className="rounded-lg border border-vortx-success/30 bg-vortx-success/8 px-4 py-3 flex items-center gap-2.5 text-sm text-ink">
                <Check className="w-4 h-4 text-vortx-success flex-shrink-0" />
                <span>You&apos;re subscribed. Check your inbox for WELCOME10.</span>
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex items-stretch rounded-lg border border-hairline focus-within:border-ink/50 transition-colors bg-canvas overflow-hidden"
              >
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="Email address"
                  aria-label="Email address for newsletter"
                  className="flex-1 min-w-0 bg-transparent px-3.5 py-2.5 text-sm text-ink focus:outline-none placeholder:text-ink-secondary/70"
                  required
                />
                <button
                  type="submit"
                  disabled={subscribing}
                  aria-label="Subscribe to newsletter"
                  className="px-4 bg-ink text-surface hover:bg-ink/88 transition-colors flex items-center justify-center disabled:opacity-50"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
            {subscribeError && !isSubscribed && (
              <p className="text-xs text-accent">{subscribeError}</p>
            )}
          </div>
        </div>

        {/* Bottom Metadata & Legal Row */}
        <div className="pt-8 flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 text-xs text-ink-secondary">
          <div className="space-y-1.5 max-w-xl">
            <p>
              {BUSINESS.supportHours} ·{' '}
              <a href="tel:+917498911906" className="hover:text-ink transition-colors">
                {BUSINESS.supportPhone}
              </a>{' '}
              ·{' '}
              <a
                href={`mailto:${BUSINESS.supportEmail}`}
                className="hover:text-ink transition-colors"
              >
                {BUSINESS.supportEmail}
              </a>
            </p>
            <p className="leading-relaxed">{BUSINESS.address}</p>
          </div>

          <div className="flex flex-col lg:items-end gap-2.5 w-full lg:w-auto">
            <div className="flex flex-wrap gap-x-5 gap-y-1.5">
              {footerLinks.legal.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="hover:text-ink transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-ink-secondary/80">
              <span>© {new Date().getFullYear()} VORTX Activewear. All rights reserved.</span>
              <span className="hidden sm:inline">·</span>
              <CreatorCredit />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
