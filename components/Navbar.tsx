'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  ShoppingBag,
  User,
  LogOut,
  Menu,
  X,
  ShieldAlert,
  Copy,
  Check,
  Sun,
  Moon,
  Search,
  ChevronRight,
} from 'lucide-react';
import { useStore } from './StoreContext';
import { Logo } from '@/components/ui/Logo';
import { Drawer } from '@/components/ui/Drawer';
import { CartDrawer } from '@/components/commerce/CartDrawer';
import { BUSINESS } from '@/lib/business';

const emptySubscribe = () => () => {};

export default function Navbar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [copiedCoupon, setCopiedCoupon] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const { user, logout, cart, openCart, theme, toggleTheme } = useStore();

  const effectiveTheme = mounted ? theme : 'dark';
  const effectiveUser = mounted ? user : null;

  const navLinks = [
    { label: 'Shop All', href: '/shop' },
    { label: 'Men', href: '/shop?gender=men' },
    { label: 'Women', href: '/shop?gender=women' },
    { label: 'Unisex', href: '/shop?gender=unisex' },
    { label: 'About', href: '/about' },
  ];

  const isLinkActive = (href: string) => {
    if (href === '/shop') {
      return pathname === '/shop' && !searchParams.get('gender');
    }
    if (href.startsWith('/shop?gender=')) {
      const gender = href.split('=').pop();
      return pathname === '/shop' && searchParams.get('gender') === gender;
    }
    return pathname === href;
  };

  const totalItemsCount = mounted ? cart.reduce((acc, item) => acc + item.quantity, 0) : 0;

  const handleCopyCode = () => {
    navigator.clipboard.writeText('WELCOME10');
    setCopiedCoupon(true);
    setTimeout(() => setCopiedCoupon(false), 2000);
  };

  return (
    <>
      <header className="sticky top-0 w-full z-40 bg-vortx-black/94 backdrop-blur-md border-b border-vortx-white/10 transition-colors duration-200">
        {/* Announcement Strip */}
        {!announcementDismissed && (
          <div className="bg-vortx-dark border-b border-vortx-white/10 text-vortx-gray py-2 px-3 sm:px-4 relative">
            <div className="vortx-container flex items-center justify-center gap-2 sm:gap-2.5 text-[10px] sm:text-2xs font-mono tracking-[0.08em] sm:tracking-[0.12em] uppercase pr-7 sm:pr-6">
              <span className="text-vortx-white font-semibold truncate">
                <span className="sm:hidden">10% off first order</span>
                <span className="hidden sm:inline">10% off your first order</span>
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                title="Copy promo code WELCOME10"
                className="inline-flex items-center gap-1 border border-vortx-white/25 hover:border-vortx-white text-vortx-white px-1.5 sm:px-2 py-0.5 transition flex-shrink-0"
              >
                <span>WELCOME10</span>
                {copiedCoupon ? (
                  <Check className="w-3 h-3 text-vortx-success" />
                ) : (
                  <Copy className="w-3 h-3 text-vortx-gray" />
                )}
              </button>
              <span className="hidden md:inline text-vortx-white/25">|</span>
              <span className="hidden md:inline">
                Free shipping above ₹{BUSINESS.freeShippingAbove.toLocaleString('en-IN')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setAnnouncementDismissed(true)}
              aria-label="Dismiss announcement"
              className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 p-1 text-vortx-gray hover:text-vortx-white transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Primary Header Bar */}
        <div className="vortx-container h-15 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Mobile Trigger + Brand */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-1.5 -ml-1.5 text-vortx-white hover:bg-vortx-white/10 transition flex-shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Logo size="sm" hideTaglineOnMobile />
          </div>

          {/* Center: Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-8 xl:gap-10">
            {navLinks.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative py-2 font-sans text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
                    active ? 'text-vortx-white' : 'text-vortx-gray hover:text-vortx-white'
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute bottom-0 inset-x-0 h-[2px] bg-vortx-red" />
                  )}
                </Link>
              );
            })}

            {effectiveUser?.role === 'admin' && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 font-mono text-2xs font-semibold uppercase tracking-[0.14em] text-vortx-white bg-vortx-white/10 px-3 py-1.5 border border-vortx-white/20 hover:bg-vortx-white hover:text-vortx-black transition"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                Admin
              </Link>
            )}
          </nav>

          {/* Right: Action Controls */}
          <div className="flex items-center gap-0.5 sm:gap-2 flex-shrink-0">
            <Link
              href="/shop?focus=search"
              aria-label="Search catalog"
              title="Search catalog"
              className="p-2 text-vortx-gray hover:text-vortx-white transition"
            >
              <Search className="w-[18px] h-[18px]" />
            </Link>

            {effectiveUser ? (
              <>
                <Link
                  href="/profile"
                  aria-label="My account"
                  title="My account"
                  className={`p-2 transition ${
                    pathname === '/profile'
                      ? 'text-vortx-white'
                      : 'text-vortx-gray hover:text-vortx-white'
                  }`}
                >
                  <User className="w-[18px] h-[18px]" />
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  aria-label="Log out"
                  title="Log out"
                  className="hidden sm:inline-flex p-2 text-vortx-gray hover:text-vortx-white transition"
                >
                  <LogOut className="w-[18px] h-[18px]" />
                </button>
              </>
            ) : (
              <Link
                href="/auth"
                aria-label="Sign in"
                title="Sign in"
                className={`p-2 transition ${
                  pathname === '/auth'
                    ? 'text-vortx-white'
                    : 'text-vortx-gray hover:text-vortx-white'
                }`}
              >
                <User className="w-[18px] h-[18px]" />
              </Link>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={effectiveTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={effectiveTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="hidden sm:inline-flex p-2 text-vortx-gray hover:text-vortx-white transition"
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
              className="relative inline-flex items-center gap-1.5 pl-2 pr-1.5 sm:pl-2.5 sm:pr-2 py-2 text-vortx-white hover:text-vortx-white/80 transition"
            >
              <ShoppingBag className="w-[18px] h-[18px]" />
              {totalItemsCount > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 bg-vortx-red text-white font-mono text-[10px] font-bold flex items-center justify-center leading-none">
                  {totalItemsCount}
                </span>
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
        <div className="px-6 py-5 border-b border-vortx-white/10 flex items-center justify-between bg-vortx-black">
          <Logo size="sm" showTagline={false} />
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="p-1.5 text-vortx-gray hover:text-vortx-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-6 py-6 flex flex-col justify-between gap-8">
          <div className="divide-y divide-vortx-white/10">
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
                    {active && <span className="w-1.5 h-1.5 bg-vortx-red" />}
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

          <div className="space-y-3 border-t border-vortx-white/10 pt-5">
            <button
              type="button"
              onClick={() => toggleTheme()}
              className="w-full flex items-center justify-between py-2.5 px-3 border border-vortx-white/15 bg-vortx-black/50 text-xs font-mono uppercase tracking-wider text-vortx-white"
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
                  className="py-3 border border-vortx-white/20 text-center font-sans text-xs font-semibold uppercase tracking-widest text-vortx-white"
                >
                  Account
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="py-3 border border-vortx-white/20 text-center font-sans text-xs font-semibold uppercase tracking-widest text-vortx-gray hover:text-vortx-white"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <Link
                href="/auth"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block w-full py-3.5 bg-vortx-white text-vortx-black text-center font-sans text-xs font-bold uppercase tracking-widest"
              >
                Sign In / Join
              </Link>
            )}
          </div>
        </nav>
      </Drawer>

      <CartDrawer />
    </>
  );
}
