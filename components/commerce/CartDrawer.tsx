'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { X, ShoppingBag, Trash2, Truck, Tag, ArrowRight } from 'lucide-react';
import { useStore } from '@/components/StoreContext';
import { formatPrice } from '@/products';
import { BUSINESS } from '@/lib/business';
import { Drawer } from '@/components/ui/Drawer';
import { Button, ButtonLink } from '@/components/ui/Button';
import { QuantitySelector } from './QuantitySelector';

export function CartDrawer() {
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const {
    user,
    cart,
    isCartOpen,
    closeCart,
    removeFromCart,
    updateCartQuantity,
    couponCode,
    discountPercent,
    applyCoupon,
    removeCoupon,
  } = useStore();

  const cartSubtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const discountAmount = Math.round(cartSubtotal * (discountPercent / 100));
  const netSubtotal = cartSubtotal - discountAmount;
  const shippingThreshold = BUSINESS.freeShippingAbove;
  const qualifiesFreeShipping = netSubtotal > shippingThreshold;
  const shippingFee = cartSubtotal === 0 || qualifiesFreeShipping ? 0 : BUSINESS.shippingFee;
  const cartTotal = netSubtotal + shippingFee;
  const totalItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const amountRemainingForFreeShipping = Math.max(0, shippingThreshold + 1 - netSubtotal);
  const freeShippingProgress = Math.min(100, Math.round((netSubtotal / (shippingThreshold + 1)) * 100));

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = couponInput.trim();
    if (!trimmed || applyingCoupon) return;

    setCouponError('');
    setApplyingCoupon(true);
    try {
      const success = await applyCoupon(trimmed);
      if (!success) {
        setCouponError('Invalid or expired promo code.');
      } else {
        setCouponInput('');
      }
    } finally {
      setApplyingCoupon(false);
    }
  };

  return (
    <Drawer
      open={isCartOpen}
      onClose={closeCart}
      ariaLabel="Shopping Bag"
      widthClassName="w-screen max-w-md"
    >
      {/* Header */}
      <div className="px-6 py-5 bg-surface border-b border-hairline flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-ink">Shopping Bag</h2>
          <span className="text-sm text-ink-secondary tabular-nums">({totalItemsCount})</span>
        </div>
        <button
          type="button"
          onClick={closeCart}
          aria-label="Close shopping bag"
          className="p-1.5 rounded-md text-ink-secondary hover:text-ink hover:bg-muted transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Subtle Free Shipping Progress */}
      <div className="px-6 py-3.5 bg-canvas border-b border-hairline space-y-2">
        <div className="flex justify-between items-center text-xs">
          {qualifiesFreeShipping ? (
            <span className="text-vortx-success flex items-center gap-1.5 font-medium">
              <Truck className="w-3.5 h-3.5" /> Free shipping unlocked
            </span>
          ) : (
            <span className="text-ink-secondary flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5" />
              Add <span className="font-medium text-ink tabular-nums">{formatPrice(amountRemainingForFreeShipping)}</span> for free shipping
            </span>
          )}
          <span className="text-ink-secondary tabular-nums">{freeShippingProgress}%</span>
        </div>
        <div className="w-full h-1 rounded-full bg-hairline overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              qualifiesFreeShipping ? 'bg-vortx-success' : 'bg-ink'
            }`}
            style={{ width: `${freeShippingProgress}%` }}
          />
        </div>
      </div>

      {/* Cart Items */}
      <div className="flex-1 overflow-y-auto px-6 py-5 divide-y divide-hairline bg-surface">
        {cart.length === 0 ? (
          <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center text-ink-secondary">
              <ShoppingBag className="w-5 h-5 stroke-[1.5]" />
            </div>
            <div className="space-y-1">
              <p className="text-base font-semibold text-ink">Your bag is empty</p>
              <p className="text-sm text-ink-secondary max-w-[240px]">
                Explore the latest VORTX essentials engineered for hybrid training.
              </p>
            </div>
            <ButtonLink href="/shop" onClick={closeCart} variant="primary" size="sm">
              Shop Collection
            </ButtonLink>
          </div>
        ) : (
          cart.map((item) => (
            <div key={item.variantId} className="flex gap-4 py-4 first:pt-0 last:pb-0">
              <div className="relative w-20 h-24 flex-shrink-0 rounded-md bg-muted overflow-hidden">
                {item.image && (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="80px"
                    className="object-cover object-top"
                  />
                )}
              </div>
              <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="text-sm font-medium text-ink leading-snug">{item.name}</h3>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.variantId)}
                      aria-label={`Remove ${item.name}`}
                      className="text-ink-secondary hover:text-accent transition-colors p-0.5 flex-shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-ink-secondary mt-0.5">
                    {item.color} · Size {item.size}
                  </p>
                  {item.isPreOrder && (
                    <span className="inline-block rounded bg-muted text-ink text-[11px] font-medium px-2 py-0.5 mt-1.5">
                      Pre-Order
                      {item.preOrderDate
                        ? ` · Ships ${new Date(item.preOrderDate).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                          })}`
                        : ''}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <QuantitySelector
                    size="sm"
                    min={0}
                    value={item.quantity}
                    onChange={(next) => updateCartQuantity(item.variantId, next)}
                  />
                  <div className="text-right tabular-nums">
                    <span className="text-sm font-medium text-ink block">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                    {item.mrp && item.mrp > item.price && (
                      <span className="text-xs text-ink-secondary line-through">
                        {formatPrice(item.mrp * item.quantity)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer Totals & Checkout */}
      {cart.length > 0 && (
        <div className="border-t border-hairline px-6 py-5 bg-canvas space-y-4">
          {couponCode ? (
            <div className="flex items-center justify-between text-xs rounded-lg border border-vortx-success/25 bg-vortx-success/8 px-3.5 py-2.5">
              <span className="text-ink font-medium flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-vortx-success" />
                {couponCode} ({discountPercent}% off)
              </span>
              <button
                type="button"
                onClick={removeCoupon}
                className="text-xs text-ink-secondary hover:text-ink underline underline-offset-2"
              >
                Remove
              </button>
            </div>
          ) : (
            <form onSubmit={handleApplyCoupon} className="space-y-1.5">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => {
                    setCouponInput(e.target.value);
                    setCouponError('');
                  }}
                  placeholder="Promo code (e.g. WELCOME10)"
                  aria-label="Promo code"
                  className="flex-1 h-10 px-3.5 rounded-lg bg-surface border border-hairline text-xs text-ink focus:outline-none focus:border-ink/50 placeholder:text-ink-secondary/70"
                />
                <Button
                  type="submit"
                  variant="secondary"
                  size="sm"
                  loading={applyingCoupon}
                  className="h-10 rounded-lg"
                >
                  Apply
                </Button>
              </div>
              {couponError && <p className="text-xs text-accent">{couponError}</p>}
            </form>
          )}

          <div className="space-y-2 text-sm text-ink-secondary tabular-nums">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="text-ink">{formatPrice(cartSubtotal)}</span>
            </div>
            {discountPercent > 0 && (
              <div className="flex justify-between text-vortx-success">
                <span>Discount ({discountPercent}%)</span>
                <span>-{formatPrice(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping</span>
              <span className="text-ink">
                {shippingFee === 0 ? 'Free' : formatPrice(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between items-baseline border-t border-hairline pt-3 text-base font-semibold text-ink">
              <span>Total</span>
              <span>{formatPrice(cartTotal)}</span>
            </div>
          </div>

          <ButtonLink
            href={user ? '/checkout' : '/auth?redirect=checkout'}
            onClick={closeCart}
            variant="primary"
            size="lg"
            fullWidth
          >
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-4 h-4" />
          </ButtonLink>
        </div>
      )}
    </Drawer>
  );
}
