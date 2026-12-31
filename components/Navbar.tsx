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
  Check,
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

  const { user, logout, cart, openCart } = useStore();
  const effectiveUser = mounted ? user : null;

  const navLinks = [
    { label: 'Shop', href: '/shop' },
    { label: 'New Arrivals', href: '/shop?filter=new' },
    { label: 'Collections', href: '/shop?filter=best' },
    { label: 'About', href: '/about' },
  ];

  const isLinkActive = (href: string) => {
    const filter = searchParams.get('filter');
    if (href === '/shop') {
      return pathname === '/shop' && !filter;
    }
    if (href === '/shop?filter=new') {
      return pathname === '/shop' && filter === 'new';
    }
    if (href === '/shop?filter=best') {
      return pathname === '/shop' && filter === 'best';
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
      <header className="sticky top-0 w-full z-40 bg-canvas border-b border-hairline">
        {/* Subtle Announcement Strip */}
        {!announcementDismissed && (
          <div className="bg-muted text-ink-secondary py-2 px-3 sm:px-4 relative border-b border-hairline/70">
            <div className="vortx-container flex items-center justify-center gap-2 text-xs pr-7 sm:pr-6">
              <span className="truncate">
                10% off your first order with code{' '}
                <button
                  type="button"
                  onClick={handleCopyCode}
                  title="Copy promo code WELCOME10"
                  className="font-medium text-ink underline underline-offset-4 decoration-ink/30 hover:decoration-ink transition-colors inline-flex items-center gap-1"
                >
                  WELCOME10
                  {copiedCoupon && <Check className="w-3 h-3 text-vortx-success" />}
                </button>
              </span>
              <span className="hidden md:inline text-ink-secondary/40">·</span>
              <span className="hidden md:inline">
                Free shipping above ₹{BUSINESS.freeShippingAbove.toLocaleString('en-IN')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setAnnouncementDismissed(true)}
              aria-label="Dismiss announcement"
              className="absolute right-2.5 sm:right-5 top-1/2 -translate-y-1/2 p-1 text-ink-secondary hover:text-ink transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Primary Minimal Header Bar */}
        <div className="vortx-container h-16 flex items-center justify-between gap-4">
          {/* Left: Mobile Trigger + Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-md text-ink hover:bg-muted transition-colors flex-shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Logo size="sm" showTagline={false} />
          </div>

          {/* Center: Minimal Navigation */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-9">
            {navLinks.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative py-1 text-[13px] font-medium transition-colors ${
                    active ? 'text-ink' : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute -bottom-[21px] inset-x-0 h-[1.5px] bg-ink" />
                  )}
                </Link>
              );
            })}

            {effectiveUser?.role === 'admin' && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-ink bg-muted px-2.5 py-1 rounded-md border border-hairline hover:border-ink/30 transition-colors"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                Admin
              </Link>
            )}
          </nav>

          {/* Right: Quiet Action Controls */}
          <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
            <Link
              href="/shop?focus=search"
              aria-label="Search catalog"
              title="Search"
              className="p-2 rounded-md text-ink-secondary hover:text-ink hover:bg-muted/70 transition-colors"
            >
              <Search className="w-[18px] h-[18px]" />
            </Link>

            {effectiveUser ? (
              <>
                <Link
                  href="/profile"
                  aria-label="My account"
                  title="Account"
                  className={`p-2 rounded-md transition-colors ${
                    pathname === '/profile'
                      ? 'text-ink bg-muted'
                      : 'text-ink-secondary hover:text-ink hover:bg-muted/70'
                  }`}
                >
                  <User className="w-[18px] h-[18px]" />
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  aria-label="Log out"
                  title="Log out"
                  className="hidden sm:inline-flex p-2 rounded-md text-ink-secondary hover:text-ink hover:bg-muted/70 transition-colors"
                >
                  <LogOut className="w-[18px] h-[18px]" />
                </button>
              </>
            ) : (
              <Link
                href="/auth"
                aria-label="Sign in"
                title="Sign in"
                className={`p-2 rounded-md transition-colors ${
                  pathname === '/auth'
                    ? 'text-ink bg-muted'
                    : 'text-ink-secondary hover:text-ink hover:bg-muted/70'
                }`}
              >
                <User className="w-[18px] h-[18px]" />
              </Link>
            )}

            <button
              type="button"
              onClick={openCart}
              aria-label={`Open shopping bag (${totalItemsCount} items)`}
              className="relative inline-flex items-center gap-1.5 px-2.5 py-2 rounded-md text-ink hover:bg-muted/70 transition-colors"
            >
              <ShoppingBag className="w-[18px] h-[18px]" />
              <span className="hidden sm:inline text-[13px] font-medium">Cart</span>
              {totalItemsCount > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-ink text-surface text-[11px] font-medium tabular-nums flex items-center justify-center leading-none">
                  {totalItemsCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Clean Mobile Navigation Drawer */}
      <Drawer
        open={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        side="left"
        widthClassName="w-80 max-w-[85vw]"
        ariaLabel="Mobile navigation"
      >
        <div className="px-6 py-5 border-b border-hairline flex items-center justify-between bg-surface">
          <Logo size="sm" showTagline={false} />
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="p-1.5 rounded-md text-ink-secondary hover:text-ink hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-6 py-6 flex flex-col justify-between gap-8 bg-surface">
          <div className="divide-y divide-hairline">
            {navLinks.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center justify-between py-4 text-[15px] font-medium transition-colors ${
                    active ? 'text-ink' : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  <span>{link.label}</span>
                  <ChevronRight className="w-4 h-4 text-ink-secondary/60" />
                </Link>
              );
            })}

            <div className="py-4 space-y-2.5">
              <p className="text-xs font-medium text-ink-secondary">Shop by Category</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Tops', href: '/shop?category=tops' },
                  { label: 'Bottoms', href: '/shop?category=bottoms' },
                  { label: 'Cut Sleeves', href: '/shop?category=cut-sleeves' },
                  { label: 'Pre-Orders', href: '/shop?filter=preorder' },
                ].map((cat) => (
                  <Link
                    key={cat.href}
                    href={cat.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="py-2 px-3 rounded-md bg-canvas text-xs font-medium text-ink hover:bg-muted transition-colors"
                  >
                    {cat.label}
                  </Link>
                ))}
              </div>
            </div>

            {effectiveUser?.role === 'admin' && (
              <Link
                href="/admin"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between py-4 text-sm font-medium text-ink"
              >
                <span className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-accent" />
                  Admin Portal
                </span>
                <ChevronRight className="w-4 h-4 text-ink-secondary/60" />
              </Link>
            )}
          </div>

          <div className="space-y-3 border-t border-hairline pt-5">
            {effectiveUser ? (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/profile"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="py-2.5 rounded-lg border border-hairline text-center text-sm font-medium text-ink hover:bg-muted transition-colors"
                >
                  Account
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="py-2.5 rounded-lg border border-hairline text-center text-sm font-medium text-ink-secondary hover:text-ink hover:bg-muted transition-colors"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <Link
                href="/auth"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block w-full py-3 rounded-lg bg-ink text-surface text-center text-sm font-medium hover:bg-ink/90 transition-colors"
              >
                Sign In / Create Account
              </Link>
            )}

            <p className="text-xs text-ink-secondary text-center pt-1">
              Free shipping above ₹{BUSINESS.freeShippingAbove.toLocaleString('en-IN')}
            </p>
          </div>
        </nav>
      </Drawer>

      {/* Shared Cart Drawer */}
      <CartDrawer />
    </>
  );
}
