'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  ShoppingBag,
  User,
  LogOut,
  Menu,
  X,
  ShieldAlert,
  Check,
  Sun,
  Moon,
  Search,
  ChevronRight,
} from 'lucide-react';
import { useStore } from './StoreContext';
import { Logo } from '@/components/ui/Logo';
import { Drawer } from '@/components/ui/Drawer';
import { BUSINESS } from '@/lib/business';

const emptySubscribe = () => () => {};

const TICKER_ITEMS = [
  `${BUSINESS.dispatchDays.toUpperCase()} FAST DISPATCH`,
  `${BUSINESS.returnWindowDays} DAY EASY RETURNS & EXCHANGES`,
  `FREE SHIPPING ABOVE ₹${BUSINESS.freeShippingAbove.toLocaleString('en-IN')}`,
  '10% OFF FIRST ORDER — CODE: WELCOME10',
];

export default function Navbar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [copiedCoupon, setCopiedCoupon] = useState(false);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const { user, logout, cart, openCart, theme, toggleTheme } = useStore();
  const effectiveTheme = mounted ? theme : 'dark';
  const effectiveUser = mounted ? user : null;
  const totalItemsCount = mounted ? cart.reduce((acc, item) => acc + item.quantity, 0) : 0;

  const navLinks = [
    { label: 'Shop All', href: '/shop' },
    { label: 'New Drop', href: '/shop?filter=new' },
    { label: 'Men', href: '/shop?gender=men' },
    { label: 'Women', href: '/shop?gender=women' },
    { label: 'About', href: '/about' },
  ];

  const isLinkActive = (href: string) => {
    const filter = searchParams.get('filter');
    const gender = searchParams.get('gender');
    if (href === '/shop') return pathname === '/shop' && !filter && !gender;
    if (href === '/shop?filter=new') return pathname === '/shop' && filter === 'new';
    if (href.startsWith('/shop?gender=')) {
      return pathname === '/shop' && gender === href.split('=').pop();
    }
    return pathname === href;
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText('WELCOME10').catch(() => {});
    setCopiedCoupon(true);
    toast.success('WELCOME10 copied — 10% off your first order');
    setTimeout(() => setCopiedCoupon(false), 2000);
  };

  return (
    <>
      <header className="sticky top-0 w-full z-40 bg-vortx-black/95 backdrop-blur-md border-b border-vortx-gray-light transition-colors duration-200">
        {/* SuppX-Inspired Athletic Announcement Ticker */}
        <div
          onClick={handleCopyCode}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') handleCopyCode();
          }}
          title="Click to copy WELCOME10 promo code"
          className="bg-[#08080a] text-white border-b border-white/10 py-2 overflow-hidden relative select-none"
        >
          <div className="animate-vortx-marquee items-center font-mono text-[10px] sm:text-3xs tracking-[0.18em] uppercase">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center shrink-0">
                {TICKER_ITEMS.map((item) => (
                  <span key={`${dup}-${item}`} className="inline-flex items-center gap-6 px-6">
                    <span>{item}</span>
                    <span className="w-1 h-1 rounded-full bg-vortx-red" />
                  </span>
                ))}
              </div>
            ))}
          </div>

          {copiedCoupon && (
            <div className="absolute inset-0 bg-[#08080a] flex items-center justify-center gap-1.5 font-mono text-[11px] tracking-[0.16em] text-vortx-success uppercase">
              <Check className="w-3.5 h-3.5" />
              <span>Code WELCOME10 copied</span>
            </div>
          )}
        </div>

        {/* Primary Athletic Header Bar */}
        <div className="vortx-container h-[68px] sm:h-[76px] flex items-center justify-between gap-3 sm:gap-5">
          {/* Left: Mobile Trigger + Brand */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-1.5 -ml-1.5 rounded-md text-vortx-white hover:bg-vortx-white/10 transition flex-shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Logo size="sm" showTagline hideTaglineOnMobile />
          </div>

          {/* Center: Bold Athletic Navigation */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-8 xl:gap-9">
            {navLinks.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative py-2 font-sans text-xs font-bold uppercase tracking-[0.16em] transition-colors ${
                    active ? 'text-vortx-white' : 'text-vortx-gray hover:text-vortx-white'
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="vortx-nav-underline"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute bottom-0 inset-x-0 h-[2px] bg-vortx-red"
                    />
                  )}
                </Link>
              );
            })}

            {effectiveUser?.role === 'admin' && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 font-mono text-2xs font-semibold uppercase tracking-[0.14em] text-vortx-white bg-vortx-gray-dark px-3 py-1.5 rounded-md border border-vortx-gray-light hover:border-vortx-white transition"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-vortx-red" />
                Admin
              </Link>
            )}
          </nav>

          {/* Right: Search, Account, Light/Dark Toggle, Cart */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            <Link
              href="/shop?focus=search"
              aria-label="Search catalog"
              title="Search catalog"
              className="p-2 rounded-md text-vortx-gray hover:text-vortx-white hover:bg-vortx-white/5 transition"
            >
              <Search className="w-[18px] h-[18px]" />
            </Link>

            {effectiveUser ? (
              <>
                <Link
                  href="/profile"
                  aria-label="My account"
                  title="My account"
                  className={`p-2 rounded-md transition ${
                    pathname === '/profile'
                      ? 'text-vortx-white bg-vortx-white/10'
                      : 'text-vortx-gray hover:text-vortx-white hover:bg-vortx-white/5'
                  }`}
                >
                  <User className="w-[18px] h-[18px]" />
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  aria-label="Log out"
                  title="Log out"
                  className="hidden sm:inline-flex p-2 rounded-md text-vortx-gray hover:text-vortx-white hover:bg-vortx-white/5 transition"
                >
                  <LogOut className="w-[18px] h-[18px]" />
                </button>
              </>
            ) : (
              <Link
                href="/auth"
                aria-label="Sign in"
                title="Sign in"
                className={`p-2 rounded-md transition ${
                  pathname === '/auth'
                    ? 'text-vortx-white bg-vortx-white/10'
                    : 'text-vortx-gray hover:text-vortx-white hover:bg-vortx-white/5'
                }`}
              >
                <User className="w-[18px] h-[18px]" />
              </Link>
            )}

            {/* Restored Light / Dark Theme Toggle (Desktop & Mobile) */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={effectiveTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={effectiveTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-md text-vortx-gray hover:text-vortx-white hover:bg-vortx-white/5 transition"
            >
              {effectiveTheme === 'dark' ? (
                <Sun className="w-[18px] h-[18px]" />
              ) : (
                <Moon className="w-[18px] h-[18px]" />
              )}
            </button>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Open shopping bag (${totalItemsCount} items)`}
              className="relative inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-2 rounded-md text-vortx-white hover:bg-vortx-white/5 transition"
            >
              <ShoppingBag className="w-[18px] h-[18px]" />
              {totalItemsCount > 0 && (
                <motion.span
                  key={totalItemsCount}
                  initial={{ scale: 0.65 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 22 }}
                  className="min-w-[18px] h-[18px] px-1 rounded-full bg-vortx-red text-white font-mono text-[10px] font-bold flex items-center justify-center leading-none"
                >
                  {totalItemsCount}
                </motion.span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <Drawer
        open={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        side="left"
        widthClassName="w-80 max-w-[85vw]"
        ariaLabel="Mobile navigation"
      >
        <div className="px-6 py-5 border-b border-vortx-gray-light flex items-center justify-between bg-vortx-black">
          <Logo size="sm" showTagline={false} />
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="p-1.5 rounded-md text-vortx-gray hover:text-vortx-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-6 py-6 flex flex-col justify-between gap-8 bg-vortx-dark">
          <div className="divide-y divide-vortx-gray-light">
            {navLinks.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center justify-between py-4 font-display text-base font-extrabold uppercase tracking-wider transition ${
                    active ? 'text-vortx-white' : 'text-vortx-gray hover:text-vortx-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {active && <span className="w-1.5 h-1.5 rounded-full bg-vortx-red" />}
                    {link.label}
                  </span>
                  <ChevronRight className="w-4 h-4 text-vortx-gray/60" />
                </Link>
              );
            })}

            <Link
              href="/shop?filter=preorder"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-between py-4 font-display text-base font-extrabold uppercase tracking-wider text-vortx-gray hover:text-vortx-white transition"
            >
              <span>Pre-Orders</span>
              <ChevronRight className="w-4 h-4 text-vortx-gray/60" />
            </Link>

            {effectiveUser?.role === 'admin' && (
              <Link
                href="/admin"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between py-4 font-mono text-xs font-bold uppercase tracking-widest text-vortx-white"
              >
                <span className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-vortx-red" />
                  Admin Portal
                </span>
                <ChevronRight className="w-4 h-4 text-vortx-gray/60" />
              </Link>
            )}
          </div>

          <div className="space-y-3 border-t border-vortx-gray-light pt-5">
            <button
              type="button"
              onClick={() => toggleTheme()}
              className="w-full flex items-center justify-between py-2.5 px-3.5 rounded-md border border-vortx-gray-light bg-vortx-black/50 text-xs font-mono uppercase tracking-wider text-vortx-white"
            >
              <span>Appearance</span>
              <span className="inline-flex items-center gap-1.5 text-vortx-gray">
                {effectiveTheme === 'dark' ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-vortx-white" /> Dark
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-vortx-white" /> Light
                  </>
                )}
              </span>
            </button>

            {effectiveUser ? (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/profile"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="py-3 rounded-md border border-vortx-gray-light text-center font-sans text-xs font-bold uppercase tracking-widest text-vortx-white"
                >
                  Account
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="py-3 rounded-md border border-vortx-gray-light text-center font-sans text-xs font-bold uppercase tracking-widest text-vortx-gray hover:text-vortx-white"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <Link
                href="/auth"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block w-full py-3.5 rounded-md bg-vortx-white text-vortx-black text-center font-sans text-xs font-bold uppercase tracking-widest"
              >
                Sign In / Join
              </Link>
            )}
          </div>
        </nav>
      </Drawer>
    </>
  );
}
