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
      <div className="px-6 py-5 bg-vortx-black border-b border-vortx-gray-light flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <ShoppingBag className="w-4 h-4 text-vortx-white" />
          <h2 className="font-display text-sm font-black tracking-[0.16em] text-vortx-white uppercase">
            Your Bag
          </h2>
          <span className="font-mono text-xs text-vortx-gray">({totalItemsCount})</span>
        </div>
        <button
          type="button"
          onClick={closeCart}
          aria-label="Close shopping bag"
          className="p-1.5 rounded-md text-vortx-gray hover:text-vortx-white hover:bg-vortx-white/10 transition"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Free Shipping Meter */}
      <div className="px-6 py-3.5 bg-vortx-gray-dark/60 border-b border-vortx-gray-light space-y-2">
        <div className="flex justify-between items-center text-2xs font-mono uppercase tracking-wider">
          {qualifiesFreeShipping ? (
            <span className="text-vortx-success flex items-center gap-1.5 font-semibold">
              <Truck className="w-3.5 h-3.5" /> Free Express Shipping Unlocked
            </span>
          ) : (
            <span className="text-vortx-white flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-vortx-gray" />
              Add {formatPrice(amountRemainingForFreeShipping)} for Free Shipping
            </span>
          )}
          <span className="text-vortx-gray">{freeShippingProgress}%</span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-vortx-gray-light overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              qualifiesFreeShipping ? 'bg-vortx-success' : 'bg-vortx-white'
            }`}
            style={{ width: `${freeShippingProgress}%` }}
          />
        </div>
      </div>

      {/* Cart Items */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-3.5 bg-vortx-dark">
        {cart.length === 0 ? (
          <div className="h-full min-h-[300px] flex flex-col items-center justify-center text-center space-y-5">
            <div className="w-14 h-14 rounded-lg border border-vortx-gray-light flex items-center justify-center text-vortx-gray/60">
              <ShoppingBag className="w-6 h-6 stroke-[1.5]" />
            </div>
            <div className="space-y-1.5">
              <p className="font-display text-sm font-black tracking-wider text-vortx-white uppercase">
                Your Bag is Empty
              </p>
              <p className="text-xs text-vortx-gray max-w-[230px]">
                Explore the latest VORTX performance essentials engineered for hybrid training.
              </p>
            </div>
            <ButtonLink href="/shop" onClick={closeCart} variant="primary" size="sm">
              Explore Collection
            </ButtonLink>
          </div>
        ) : (
          cart.map((item) => (
            <div
              key={item.variantId}
              className="flex gap-4 p-3.5 rounded-lg border border-vortx-gray-light bg-vortx-black/70"
            >
              <div className="relative w-20 h-24 flex-shrink-0 rounded-md bg-vortx-gray-dark border border-vortx-gray-light overflow-hidden">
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
                    <h3 className="font-sans text-xs sm:text-sm font-bold tracking-wide text-vortx-white uppercase leading-snug">
                      {item.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.variantId)}
                      aria-label={`Remove ${item.name}`}
                      className="text-vortx-gray hover:text-vortx-red transition p-0.5 flex-shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="font-mono text-2xs text-vortx-gray uppercase mt-1">
                    {item.color} / Size {item.size}
                  </p>
                  {item.isPreOrder && (
                    <span className="inline-block rounded border border-vortx-gray-light text-vortx-white font-mono text-3xs uppercase tracking-widest px-2 py-0.5 mt-1.5">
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
                  <div className="text-right font-mono">
                    <span className="text-sm font-bold text-vortx-white block">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                    {item.mrp && item.mrp > item.price && (
                      <span className="text-3xs text-vortx-gray line-through">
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
        <div className="border-t border-vortx-gray-light px-6 py-5 bg-vortx-black space-y-4">
          {couponCode ? (
            <div className="flex items-center justify-between text-xs rounded-md border border-vortx-success/30 bg-vortx-success/10 px-3 py-2.5">
              <span className="font-mono text-vortx-white font-semibold flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-vortx-success" />
                {couponCode} (-{discountPercent}%)
              </span>
              <button
                type="button"
                onClick={removeCoupon}
                className="text-2xs font-mono uppercase tracking-wider text-vortx-gray hover:text-vortx-white underline"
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
                  placeholder="PROMO CODE (WELCOME10)"
                  aria-label="Promo code"
                  className="flex-1 h-10 px-3 rounded-md bg-vortx-dark border border-vortx-gray-light text-xs text-vortx-white focus:outline-none focus:border-vortx-white font-mono placeholder:text-vortx-gray/60 uppercase"
                />
                <Button
                  type="submit"
                  variant="outline"
                  size="sm"
                  loading={applyingCoupon}
                  className="h-10"
                >
                  Apply
                </Button>
              </div>
              {couponError && (
                <p className="text-2xs font-sans text-vortx-red font-medium">{couponError}</p>
              )}
            </form>
          )}

          <div className="space-y-2 text-xs text-vortx-gray">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-mono text-vortx-white">{formatPrice(cartSubtotal)}</span>
            </div>
            {discountPercent > 0 && (
              <div className="flex justify-between text-vortx-success">
                <span>Discount ({discountPercent}%)</span>
                <span className="font-mono">-{formatPrice(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping</span>
              <span className="font-mono text-vortx-white">
                {shippingFee === 0 ? 'FREE' : formatPrice(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between items-baseline border-t border-vortx-gray-light pt-3 text-sm font-bold text-vortx-white">
              <span className="font-display tracking-wider uppercase">Total</span>
              <span className="font-mono text-base">{formatPrice(cartTotal)}</span>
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
