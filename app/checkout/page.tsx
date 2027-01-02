'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Plus,
  CreditCard,
  Landmark,
  Truck,
  Wallet,
  Check,
  X,
  Lock,
  Tag,
  ArrowLeft,
} from 'lucide-react';
import { useStore } from '@/components/StoreContext';
import { formatPrice } from '@/products';
import { BUSINESS } from '@/lib/business';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export default function CheckoutPage() {
  const router = useRouter();
  const {
    user,
    cart,
    addresses,
    addAddress,
    placeOrder,
    couponCode,
    discountPercent,
    applyCoupon,
    removeCoupon,
    completeOnlineOrder,
  } = useStore();

  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<
    'razorpay' | 'cod' | 'upi' | 'card' | 'netbanking'
  >('card');

  const [showAddressModal, setShowAddressModal] = useState(false);
  const [razorpayLoading, setRazorpayLoading] = useState(false);

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const [addressError, setAddressError] = useState('');
  const [checkoutError, setCheckoutError] = useState('');

  const [type, setType] = useState<'shipping' | 'billing'>('shipping');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    if (!user) {
      router.push('/auth?redirect=checkout');
      return;
    }
    if (cart.length === 0) {
      router.push('/shop');
    }
  }, [user, cart, router]);

  const effectiveAddressId = selectedAddressId || addresses[0]?.id || '';

  if (!user || cart.length === 0) return null;

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const discount = Math.round(subtotal * (discountPercent / 100));
  const shipping = subtotal - discount > BUSINESS.freeShippingAbove ? 0 : BUSINESS.shippingFee;
  const total = subtotal - discount + shipping;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim() || applyingCoupon) return;
    setCouponError('');
    setApplyingCoupon(true);
    try {
      const ok = await applyCoupon(couponInput.trim());
      if (!ok) {
        setCouponError('Invalid or expired promo code.');
      } else {
        setCouponInput('');
      }
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleAddNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressLine1 || !city || !state || !postalCode || !phone) {
      setAddressError('Please fill out all required fields.');
      return;
    }
    if (addressLine1.trim().length < 5) {
      setAddressError('Address Line 1 must be at least 5 characters.');
      return;
    }
    if (city.trim().length < 2) {
      setAddressError('City name must be at least 2 characters.');
      return;
    }
    if (state.trim().length < 2) {
      setAddressError('State name must be at least 2 characters.');
      return;
    }

    const cleanPincode = postalCode.replace(/\D/g, '');
    if (cleanPincode.length !== 6) {
      setAddressError('Please enter a valid 6-digit pincode.');
      return;
    }

    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      setAddressError('Please enter a valid 10-digit phone number.');
      return;
    }

    addAddress({
      type,
      addressLine1,
      addressLine2,
      city,
      state,
      postalCode: cleanPincode,
      country: 'India',
      phone: cleanPhone,
    });

    setAddressLine1('');
    setAddressLine2('');
    setCity('');
    setState('');
    setPostalCode('');
    setPhone('');
    setAddressError('');
    setShowAddressModal(false);
  };

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (typeof window !== 'undefined' && (window as unknown as { Razorpay?: unknown }).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleOrderSubmission = async () => {
    if (razorpayLoading) return;

    if (!effectiveAddressId) {
      setCheckoutError('Please select or add a delivery address.');
      return;
    }

    setCheckoutError('');
    setRazorpayLoading(true);

    if (paymentMethod === 'cod') {
      try {
        const orderNum = await placeOrder('cod', effectiveAddressId);
        router.push(`/profile?success=true&order=${orderNum}`);
      } catch (err: unknown) {
        setCheckoutError(err instanceof Error ? err.message : 'Error processing order.');
        setRazorpayLoading(false);
      }
      return;
    }

    if (!isSupabaseConfigured) {
      setCheckoutError(
        'Online payments are unavailable right now. Please choose Cash on Delivery.'
      );
      setRazorpayLoading(false);
      return;
    }

    let createdOrderId: string | null = null;
    let paymentSettled = false;

    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        throw new Error('Failed to load the payment SDK. Please check your network connection.');
      }

      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      if (!accessToken) throw new Error('Your session has expired. Please log in again.');
      const authHeaders = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      };

      const res = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          addressId: effectiveAddressId,
          couponCode: couponCode || undefined,
          paymentMethod,
          items: cart.map((c) => ({ productVariantId: c.variantId, quantity: c.quantity })),
        }),
      });
      const orderData = await res.json();
      if (!res.ok || orderData.error) {
        throw new Error(orderData.error || 'Failed to initialize payment.');
      }
      createdOrderId = orderData.orderId;

      const RazorpayCtor = (
        window as unknown as {
          Razorpay: new (opts: Record<string, unknown>) => {
            on: (e: string, cb: (r: { error?: { description?: string } }) => void) => void;
            open: () => void;
          };
        }
      ).Razorpay;
      const rzp = new RazorpayCtor({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'VORTX Activewear',
        description: `Order ${orderData.orderNumber}`,
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: user?.fullName || '',
          email: user?.email || '',
          contact: addresses.find((a) => a.id === effectiveAddressId)?.phone || user?.phone || '',
        },
        theme: { color: '#202020' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          paymentSettled = true;
          try {
            const { data: fresh } = await supabase.auth.getSession();
            const verifyRes = await fetch('/api/razorpay/verify-payment', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${fresh.session?.access_token || accessToken}`,
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyData.success) {
              throw new Error(verifyData.error || 'Payment verification failed.');
            }
            await completeOnlineOrder();
            router.push(`/profile?success=true&order=${orderData.orderNumber}`);
          } catch (err: unknown) {
            setCheckoutError(
              `${
                err instanceof Error ? err.message : 'We could not confirm your payment.'
              } If you were charged, your order ${
                orderData.orderNumber
              } will be confirmed automatically — do not pay again.`
            );
            setRazorpayLoading(false);
          }
        },
        modal: {
          ondismiss: async () => {
            if (paymentSettled) return;
            await supabase.rpc('cancel_my_pending_order', { p_order_id: createdOrderId });
            setCheckoutError('Payment was cancelled. You have not been charged.');
            setRazorpayLoading(false);
          },
        },
      });
      rzp.on('payment.failed', (resp) => {
        setCheckoutError(resp?.error?.description || 'Payment failed. You can try again.');
      });
      rzp.open();
    } catch (err: unknown) {
      if (createdOrderId && !paymentSettled) {
        await supabase.rpc('cancel_my_pending_order', { p_order_id: createdOrderId });
      }
      setCheckoutError(err instanceof Error ? err.message : 'Error processing payment request.');
      setRazorpayLoading(false);
    }
  };

  return (
    <div className="bg-canvas min-h-screen text-ink pb-20">
      <section className="border-b border-hairline bg-surface py-10 sm:py-12">
        <div className="vortx-container flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Continue Shopping
            </Link>
            <h1 className="font-display text-3xl sm:text-4xl font-black uppercase tracking-tight text-ink">
              Secure Checkout
            </h1>
          </div>

          <div className="flex items-center gap-2.5 text-xs text-ink-secondary">
            <span>Bag</span>
            <span>/</span>
            <span className="text-ink font-medium">Checkout</span>
            <span>/</span>
            <span>Confirmation</span>
          </div>
        </div>
      </section>

      <div className="vortx-container pt-10 sm:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-12 items-start">
          {/* LEFT: ADDRESS & PAYMENT */}
          <div className="lg:col-span-7 space-y-8">
            <section className="p-6 sm:p-8 rounded-xl border border-hairline bg-surface space-y-6">
              <div className="flex items-center justify-between gap-4 border-b border-hairline pb-4">
                <div>
                  <span className="text-xs text-ink-secondary">Step 1</span>
                  <h2 className="text-base sm:text-lg font-semibold text-ink">Delivery Address</h2>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowAddressModal(true)}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add New</span>
                </Button>
              </div>

              {addresses.length === 0 ? (
                <div className="text-center py-10 rounded-lg bg-canvas border border-hairline space-y-3">
                  <p className="text-sm text-ink-secondary">No delivery address saved yet.</p>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => setShowAddressModal(true)}
                  >
                    Add Delivery Address
                  </Button>
                </div>
              ) : (
                <div
                  role="radiogroup"
                  aria-label="Saved delivery addresses"
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
                >
                  {addresses.map((addr) => {
                    const selected = effectiveAddressId === addr.id;
                    return (
                      <button
                        type="button"
                        key={addr.id}
                        role="radio"
                        aria-checked={selected}
                        onClick={() => {
                          setSelectedAddressId(addr.id);
                          setCheckoutError('');
                        }}
                        className={`w-full text-left p-4 rounded-lg border transition-colors ${
                          selected
                            ? 'border-ink bg-canvas'
                            : 'border-hairline bg-surface hover:border-ink/35'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-medium capitalize px-2 py-0.5 rounded bg-muted text-ink">
                            {addr.type}
                          </span>
                          {selected && (
                            <span className="w-5 h-5 rounded-full bg-ink text-surface flex items-center justify-center">
                              <Check className="w-3 h-3" />
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-medium text-ink">{addr.addressLine1}</p>
                        {addr.addressLine2 && (
                          <p className="text-xs text-ink-secondary mt-0.5">{addr.addressLine2}</p>
                        )}
                        <p className="text-xs text-ink-secondary mt-1">
                          {addr.city}, {addr.state} — {addr.postalCode}
                        </p>
                        <p className="text-xs text-ink-secondary tabular-nums mt-2">
                          +91 {addr.phone}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="p-6 sm:p-8 rounded-xl border border-hairline bg-surface space-y-6">
              <div className="border-b border-hairline pb-4">
                <span className="text-xs text-ink-secondary">Step 2</span>
                <h2 className="text-base sm:text-lg font-semibold text-ink">Payment Method</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[
                  {
                    id: 'card' as const,
                    label: 'Credit / Debit Card',
                    sub: 'Visa, Mastercard, RuPay',
                    icon: CreditCard,
                  },
                  {
                    id: 'upi' as const,
                    label: 'UPI Instant Pay',
                    sub: 'GPay, PhonePe, Paytm, BHIM',
                    icon: Wallet,
                  },
                  {
                    id: 'netbanking' as const,
                    label: 'Net Banking',
                    sub: 'All major Indian banks',
                    icon: Landmark,
                  },
                  {
                    id: 'cod' as const,
                    label: 'Cash on Delivery',
                    sub: 'Pay in cash upon delivery',
                    icon: Truck,
                  },
                ].map((method) => {
                  const Icon = method.icon;
                  const active = paymentMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setPaymentMethod(method.id)}
                      className={`p-4 rounded-lg border text-left flex items-start gap-3 transition-colors ${
                        active
                          ? 'border-ink bg-canvas'
                          : 'border-hairline bg-surface hover:border-ink/35'
                      }`}
                    >
                      <Icon
                        className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                          active ? 'text-ink' : 'text-ink-secondary'
                        }`}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ink">{method.label}</p>
                        <p className="text-xs text-ink-secondary mt-0.5">{method.sub}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {paymentMethod !== 'cod' && (
                <div className="flex items-center gap-2.5 text-xs text-ink-secondary p-3.5 rounded-lg bg-canvas border border-hairline">
                  <ShieldCheck className="w-4 h-4 text-vortx-success flex-shrink-0" />
                  <span>
                    Encrypted end-to-end via Razorpay. Your card or UPI details are never stored on
                    VORTX servers.
                  </span>
                </div>
              )}
            </section>
          </div>

          {/* RIGHT: ORDER SUMMARY */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="p-6 sm:p-8 rounded-xl border border-hairline bg-surface space-y-6">
              <div className="flex items-center justify-between border-b border-hairline pb-4">
                <h2 className="text-base sm:text-lg font-semibold text-ink">Order Summary</h2>
                <span className="text-xs text-ink-secondary tabular-nums">
                  {cart.reduce((s, i) => s + i.quantity, 0)} items
                </span>
              </div>

              <div className="max-h-72 overflow-y-auto space-y-3.5 pr-1">
                {cart.map((item) => (
                  <div key={item.variantId} className="flex gap-3.5 items-center">
                    <div className="relative w-14 h-18 rounded-md bg-muted flex-shrink-0 overflow-hidden">
                      {item.image && (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="56px"
                          className="object-cover object-top"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-ink truncate">{item.name}</p>
                      <p className="text-xs text-ink-secondary mt-0.5">
                        {item.color} · {item.size} × {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-ink tabular-nums whitespace-nowrap">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-hairline pt-4">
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
                        className="flex-1 h-10 px-3.5 rounded-lg bg-canvas border border-hairline text-xs text-ink focus:outline-none focus:border-ink/45 placeholder:text-ink-secondary/65"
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
              </div>

              <div className="border-t border-hairline pt-4 space-y-2.5 text-sm text-ink-secondary tabular-nums">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-ink">{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-vortx-success">
                    <span>Discount ({discountPercent}%)</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="text-ink">
                    {shipping === 0 ? 'Free' : formatPrice(shipping)}
                  </span>
                </div>
                <div className="flex justify-between items-baseline border-t border-hairline pt-3.5 text-base font-semibold text-ink">
                  <span>Total</span>
                  <span className="text-lg">{formatPrice(total)}</span>
                </div>
              </div>

              {checkoutError && (
                <p className="text-xs text-accent bg-accent/8 border border-accent/20 rounded-lg p-3.5 leading-relaxed">
                  {checkoutError}
                </p>
              )}

              <Button
                type="button"
                variant="primary"
                size="lg"
                fullWidth
                loading={razorpayLoading}
                onClick={handleOrderSubmission}
              >
                <Lock className="w-3.5 h-3.5" />
                <span>
                  {razorpayLoading
                    ? 'Processing…'
                    : paymentMethod === 'cod'
                      ? `Confirm COD Order · ${formatPrice(total)}`
                      : `Pay & Place Order · ${formatPrice(total)}`}
                </span>
              </Button>
            </div>
          </aside>
        </div>
      </div>

      <Modal
        open={showAddressModal}
        onClose={() => {
          setShowAddressModal(false);
          setAddressError('');
        }}
      >
        <form
          onSubmit={handleAddNewAddress}
          className="w-full max-w-lg rounded-xl bg-surface border border-hairline p-6 sm:p-8 elevated space-y-5"
        >
          <div className="flex justify-between items-center border-b border-hairline pb-4">
            <h3 className="text-lg font-semibold text-ink">Add Delivery Address</h3>
            <button
              type="button"
              onClick={() => {
                setShowAddressModal(false);
                setAddressError('');
              }}
              aria-label="Close modal"
              className="p-1 rounded-md text-ink-secondary hover:text-ink hover:bg-muted transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="addr-type"
                className="block text-xs font-medium text-ink-secondary mb-1.5"
              >
                Address Type
              </label>
              <select
                id="addr-type"
                value={type}
                onChange={(e) => setType(e.target.value as 'shipping' | 'billing')}
                className="w-full h-11 rounded-lg bg-canvas border border-hairline px-3.5 text-sm text-ink focus:outline-none focus:border-ink/45"
              >
                <option value="shipping">Shipping</option>
                <option value="billing">Billing</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="addr-phone"
                className="block text-xs font-medium text-ink-secondary mb-1.5"
              >
                10-Digit Phone
              </label>
              <input
                id="addr-phone"
                type="tel"
                value={phone}
                maxLength={10}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="9876543210"
                className="w-full h-11 rounded-lg bg-canvas border border-hairline px-3.5 text-sm tabular-nums text-ink focus:outline-none focus:border-ink/45 placeholder:text-ink-secondary/60"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="addr-line1"
              className="block text-xs font-medium text-ink-secondary mb-1.5"
            >
              Address Line 1
            </label>
            <input
              id="addr-line1"
              type="text"
              value={addressLine1}
              onChange={(e) => setAddressLine1(e.target.value)}
              placeholder="House / Flat No., Building, Street"
              className="w-full h-11 rounded-lg bg-canvas border border-hairline px-3.5 text-sm text-ink focus:outline-none focus:border-ink/45 placeholder:text-ink-secondary/60"
              required
            />
          </div>

          <div>
            <label
              htmlFor="addr-line2"
              className="block text-xs font-medium text-ink-secondary mb-1.5"
            >
              Address Line 2 (Optional)
            </label>
            <input
              id="addr-line2"
              type="text"
              value={addressLine2}
              onChange={(e) => setAddressLine2(e.target.value)}
              placeholder="Locality, Area, Landmark"
              className="w-full h-11 rounded-lg bg-canvas border border-hairline px-3.5 text-sm text-ink focus:outline-none focus:border-ink/45 placeholder:text-ink-secondary/60"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="addr-city"
                className="block text-xs font-medium text-ink-secondary mb-1.5"
              >
                City
              </label>
              <input
                id="addr-city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="w-full h-11 rounded-lg bg-canvas border border-hairline px-3.5 text-sm text-ink focus:outline-none focus:border-ink/45 placeholder:text-ink-secondary/60"
                required
              />
            </div>
            <div>
              <label
                htmlFor="addr-state"
                className="block text-xs font-medium text-ink-secondary mb-1.5"
              >
                State
              </label>
              <input
                id="addr-state"
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="State"
                className="w-full h-11 rounded-lg bg-canvas border border-hairline px-3.5 text-sm text-ink focus:outline-none focus:border-ink/45 placeholder:text-ink-secondary/60"
                required
              />
            </div>
            <div>
              <label
                htmlFor="addr-postal"
                className="block text-xs font-medium text-ink-secondary mb-1.5"
              >
                Pincode
              </label>
              <input
                id="addr-postal"
                type="text"
                value={postalCode}
                maxLength={6}
                onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, ''))}
                placeholder="400001"
                className="w-full h-11 rounded-lg bg-canvas border border-hairline px-3.5 text-sm tabular-nums text-ink focus:outline-none focus:border-ink/45 placeholder:text-ink-secondary/60"
                required
              />
            </div>
          </div>

          {addressError && (
            <p className="text-xs text-accent bg-accent/8 border border-accent/20 rounded-lg p-3">
              {addressError}
            </p>
          )}

          <Button type="submit" variant="primary" size="lg" fullWidth>
            Save Address
          </Button>
        </form>
      </Modal>
    </div>
  );
}
