'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Instagram, Phone, Mail, Clock, MapPin, Check } from 'lucide-react';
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
      { label: 'New Drop', href: '/shop?filter=new' },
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
    <footer className="bg-vortx-dark border-t border-vortx-gray-light text-vortx-white font-sans mt-auto">
      <div className="vortx-container py-16 sm:py-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-12 sm:gap-10 pb-14 sm:pb-16 border-b border-vortx-gray-light">
          <div className="sm:col-span-2 lg:col-span-4 space-y-5">
            <Logo size="md" showTagline tagline="FOR WARRIORS, NOT WATCHERS." />
            <p className="text-sm text-vortx-gray leading-relaxed max-w-sm">
              Ultra-premium performance activewear engineered for the hybrid athlete. Built for heavy sessions, fast miles, and disciplined movement.
            </p>
            <div className="flex items-center gap-2.5">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="VORTX on Instagram"
                className="w-9 h-9 rounded-md border border-vortx-gray-light flex items-center justify-center text-vortx-gray hover:bg-vortx-white hover:text-vortx-black hover:border-vortx-white transition"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={`mailto:${BUSINESS.supportEmail}`}
                aria-label="Email VORTX support"
                className="w-9 h-9 rounded-md border border-vortx-gray-light flex items-center justify-center text-vortx-gray hover:bg-vortx-white hover:text-vortx-black hover:border-vortx-white transition"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-mono text-2xs font-semibold tracking-[0.2em] text-vortx-white uppercase">
              Catalog
            </h3>
            <ul className="space-y-3 text-sm">
              {footerLinks.shop.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-vortx-gray hover:text-vortx-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-mono text-2xs font-semibold tracking-[0.2em] text-vortx-white uppercase">
              Support
            </h3>
            <ul className="space-y-3 text-sm">
              {footerLinks.support.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-vortx-gray hover:text-vortx-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="sm:col-span-2 lg:col-span-4 space-y-4">
            <h3 className="font-mono text-2xs font-semibold tracking-[0.2em] text-vortx-white uppercase">
              Join the Roster
            </h3>
            <p className="text-sm text-vortx-gray leading-relaxed max-w-sm">
              Early access to limited drops and restocks. New subscribers receive 10% off with code{' '}
              <span className="font-mono font-semibold text-vortx-white">WELCOME10</span>.
            </p>
            {isSubscribed ? (
              <div className="rounded-md border border-vortx-success/30 bg-vortx-success/10 px-4 py-3 flex items-center gap-2.5 text-xs font-mono text-vortx-white">
                <Check className="w-4 h-4 text-vortx-success flex-shrink-0" />
                <span>YOU&apos;RE IN. CHECK YOUR INBOX FOR WELCOME10.</span>
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex items-stretch rounded-md overflow-hidden border border-vortx-gray-light focus-within:border-vortx-white transition bg-vortx-black"
              >
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="Enter your email"
                  aria-label="Email address for newsletter"
                  className="flex-1 min-w-0 bg-transparent px-4 py-3 text-sm text-vortx-white focus:outline-none placeholder:text-vortx-gray/60"
                  required
                />
                <button
                  type="submit"
                  disabled={subscribing}
                  aria-label="Subscribe to newsletter"
                  className="px-4 bg-vortx-white text-vortx-black hover:opacity-90 transition flex items-center justify-center disabled:opacity-50"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
            {subscribeError && !isSubscribed && (
              <p className="text-xs font-sans text-vortx-red">{subscribeError}</p>
            )}
          </div>
        </div>

        <div className="pt-8 sm:pt-10 flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8">
          <div className="space-y-2.5 text-xs text-vortx-gray font-mono max-w-2xl">
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-vortx-white flex-shrink-0" />
                {BUSINESS.supportHours}
              </span>
              <a
                href="tel:+917498911906"
                className="inline-flex items-center gap-1.5 hover:text-vortx-white transition"
              >
                <Phone className="w-3.5 h-3.5 text-vortx-white flex-shrink-0" />
                {BUSINESS.supportPhone}
              </a>
              <a
                href={`mailto:${BUSINESS.supportEmail}`}
                className="inline-flex items-center gap-1.5 hover:text-vortx-white transition"
              >
                <Mail className="w-3.5 h-3.5 text-vortx-white flex-shrink-0" />
                {BUSINESS.supportEmail}
              </a>
            </div>
            <p className="flex items-start gap-1.5 text-2xs leading-relaxed">
              <MapPin className="w-3.5 h-3.5 text-vortx-white flex-shrink-0 mt-0.5" />
              <span>{BUSINESS.address}</span>
            </p>
          </div>

          <div className="flex flex-col lg:items-end gap-3 text-xs text-vortx-gray w-full lg:w-auto">
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {footerLinks.legal.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="hover:text-vortx-white transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-2xs font-mono">
              <span>© {new Date().getFullYear()} VORTX ACTIVEWEAR. ALL RIGHTS RESERVED.</span>
              <span className="hidden sm:inline text-vortx-gray-light">·</span>
              <CreatorCredit />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
