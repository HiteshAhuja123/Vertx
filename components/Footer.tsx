'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useStore } from './StoreContext';
import { ArrowRight, Instagram, Phone, Mail, Clock, MapPin } from 'lucide-react';
import { BUSINESS } from '@/lib/business';
import { Logo } from '@/components/ui/Logo';
import { CreatorCredit } from '@/components/ui/CreatorCredit';

export default function Footer() {
  const [emailInput, setEmailInput] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const { applyCoupon } = useStore();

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
      { label: 'All Products', href: '/shop' },
      { label: 'New Arrivals', href: '/shop?filter=new' },
      { label: 'Best Sellers', href: '/shop?filter=best' },
      { label: 'Pre-Orders', href: '/shop?filter=preorder' },
    ],
    support: [
      { label: 'Track Order', href: '/profile#orders' },
      { label: 'Business Support', href: '/about#contact' },
      { label: 'Size Guide & FAQs', href: '/about#faq' },
    ],
    legal: [
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms & Conditions', href: '/terms' },
      { label: 'Return & Refund Policy', href: '/refund-policy' },
      { label: 'Shipping Policy', href: '/shipping-policy' },
    ]
  };

  return (
    <footer className="bg-vortx-black border-t border-vortx-white/10 text-vortx-white font-sans mt-auto">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-20">
        
        {/* Top Grid section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 sm:gap-16 mb-12 sm:mb-20">
          
          {/* Logo & Slogan info */}
          <div className="lg:col-span-2 space-y-6 sm:space-y-8">
            <Logo size="md" tagline="FOR WARRIORS, NOT WATCHERS." />
            <p className="text-base text-vortx-gray leading-relaxed max-w-lg">
              We design and engineer high-performance activewear for the hybrid athlete. VORTX is built on relentless drive, structural minimalism, and absolute performance. 
            </p>
            <div className="flex gap-4">
              <a href="https://instagram.com" className="w-8 h-8 rounded-full border border-vortx-white/20 flex items-center justify-center hover:bg-vortx-white hover:text-vortx-black hover:border-vortx-white transition duration-300">
                <Instagram className="w-3.5 h-3.5" />
              </a>
              <a href={`mailto:${BUSINESS.supportEmail}`} className="w-8 h-8 rounded-full border border-vortx-white/20 flex items-center justify-center hover:bg-vortx-white hover:text-vortx-black hover:border-vortx-white transition duration-300">
                <Mail className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Quick links columns */}
          <div>
            <h4 className="font-display text-xs font-extrabold tracking-[0.2em] text-vortx-white mb-6 uppercase">CATALOG</h4>
            <ul className="space-y-3.5 text-xs font-medium">
              {footerLinks.shop.map((link, i) => (
                <li key={i}>
                  <Link href={link.href} className="text-vortx-gray hover:text-vortx-white transition duration-300">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display text-xs font-extrabold tracking-[0.2em] text-vortx-white mb-6 uppercase">HELP</h4>
            <ul className="space-y-3.5 text-xs font-medium">
              {footerLinks.support.map((link, i) => (
                <li key={i}>
                  <Link href={link.href} className="text-vortx-gray hover:text-vortx-white transition duration-300">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter Subscribe */}
          <div>
            <h4 className="font-display text-xs font-extrabold tracking-[0.2em] text-vortx-white mb-6 uppercase">NEWSLETTER</h4>
            <div className="space-y-4">
              <p className="text-xs text-vortx-gray leading-relaxed font-medium">
                Join the clan. Receive 10% off your first drop.
              </p>
              {isSubscribed ? (
                <div className="border border-vortx-white/20 p-3 bg-vortx-white/5">
                  <p className="text-2xs font-mono text-vortx-white uppercase font-bold tracking-wider">
                    CHECK YOUR EMAIL. CODE WELCOME10 SENT.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex border-b border-vortx-white/35 focus-within:border-vortx-white transition pb-1">
                  <input 
                    type="email" 
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="ENTER YOUR EMAIL" 
                    className="w-full bg-transparent border-none text-xs text-vortx-white focus:outline-none placeholder:text-vortx-gray/50 py-2 font-mono"
                    required
                  />
                  <button type="submit" disabled={subscribing} className="text-vortx-gray hover:text-vortx-white transition pl-2 disabled:opacity-50">
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
              {subscribeError && !isSubscribed && (
                <p className="text-2xs font-mono text-vortx-red">{subscribeError}</p>
              )}
            </div>
          </div>

        </div>

        {/* Brand statement / Hours info / Copyright */}
        <div className="border-t border-vortx-white/10 pt-8 sm:pt-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div className="space-y-3 text-xs text-vortx-gray font-mono font-medium max-w-xl">
            <div className="flex flex-wrap gap-x-5 sm:gap-x-8 gap-y-2.5">
              <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-vortx-white flex-shrink-0" /> SUPPORT: MON–SAT, 9AM–6PM</span>
              <a href="tel:+917498911906" className="flex items-center gap-1.5 hover:text-vortx-white transition"><Phone className="w-3.5 h-3.5 text-vortx-white flex-shrink-0" /> {BUSINESS.supportPhone}</a>
              <a href={`mailto:${BUSINESS.supportEmail}`} className="flex items-center gap-1.5 hover:text-vortx-white transition"><Mail className="w-3.5 h-3.5 text-vortx-white flex-shrink-0" /> {BUSINESS.supportEmail}</a>
            </div>
            <p className="flex items-start gap-1.5 text-2xs leading-relaxed">
              <MapPin className="w-3.5 h-3.5 text-vortx-white flex-shrink-0 mt-0.5" />
              <span>{BUSINESS.address}</span>
            </p>
          </div>

          <div className="flex flex-col md:items-end gap-3 text-xs text-vortx-gray font-medium w-full md:w-auto">
            <div className="flex flex-wrap gap-x-4 sm:gap-x-6 gap-y-2 mb-1">
              {footerLinks.legal.map((link, i) => (
                <Link key={i} href={link.href} className="hover:text-vortx-white transition">
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <p className="text-2xs font-mono">© {new Date().getFullYear()} VORTX ACTIVEWEAR CO. ALL RIGHTS RESERVED.</p>
              <span className="hidden sm:inline text-vortx-gray/30">·</span>
              <CreatorCredit />
            </div>
          </div>
        </div>

      </div>
    </footer>
  );
}
