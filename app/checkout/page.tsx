'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useStore, Address } from '@/components/StoreContext';
import { ShieldCheck, Plus, CreditCard, Landmark, Truck, Wallet, Check, AlertTriangle, X } from 'lucide-react';
import { formatPrice } from '@/products';
import { Modal } from '@/components/ui/Modal';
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
    completeOnlineOrder
  } = useStore();

  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod' | 'upi' | 'card' | 'netbanking'>('card');
  
  // Modals and simulators
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [razorpayLoading, setRazorpayLoading] = useState(false);

  // Inline error state validation
  const [addressError, setAddressError] = useState('');
  const [checkoutError, setCheckoutError] = useState('');

  // Form inputs for new address
  const [type, setType] = useState<'shipping' | 'billing'>('shipping');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [phone, setPhone] = useState('');

  // Clear errors when context changes
  useEffect(() => {
    if (!showAddressModal) {
      setAddressError('');
    }
  }, [showAddressModal]);

  useEffect(() => {
    if (selectedAddressId) {
      setCheckoutError('');
    }
  }, [selectedAddressId]);

  useEffect(() => {
    if (!user) {
      router.push('/auth?redirect=checkout');
      return;
    }
    if (cart.length === 0) {
      router.push('/shop');
      return;
    }
    // Set default address
    if (addresses.length > 0) {
      setSelectedAddressId(addresses[0].id);
    }
  }, [user, cart, addresses, router]);

  if (!user || cart.length === 0) return null;

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const discount = Math.round(subtotal * (discountPercent / 100));
  const shipping = (subtotal - discount) > 3000 ? 0 : 250;
  const total = subtotal - discount + shipping;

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

    // Pincode digit validation
    const cleanPincode = postalCode.replace(/\D/g, '');
    if (cleanPincode.length !== 6) {
      setAddressError('Please enter a valid 6-digit pincode.');
      return;
    }

    // Phone number digit validation check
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
      phone: cleanPhone
    });

    // Reset fields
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
      if (typeof window !== 'undefined' && (window as any).Razorpay) {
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
    // Guard against double-clicks creating two orders.
    if (razorpayLoading) return;

    if (!selectedAddressId) {
      setCheckoutError('Please select or add a shipping address.');
      return;
    }

    setCheckoutError('');
    setRazorpayLoading(true);

    if (paymentMethod === 'cod') {
      try {
        const orderNum = await placeOrder('cod', selectedAddressId);
        router.push(`/profile?success=true&order=${orderNum}`);
      } catch (err: any) {
        setCheckoutError(err.message || 'Error processing order.');
        setRazorpayLoading(false);
      }
      return;
    }

    if (!isSupabaseConfigured) {
      setCheckoutError('Online payments are unavailable right now. Please choose Cash on Delivery.');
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
      const authHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` };

      // 1. The server creates the order + Razorpay order. The amount is never sent from here.
      const res = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          addressId: selectedAddressId,
          couponCode: couponCode || undefined,
          paymentMethod,
          items: cart.map(c => ({ productVariantId: c.variantId, quantity: c.quantity })),
        }),
      });
      const orderData = await res.json();
      if (!res.ok || orderData.error) {
        throw new Error(orderData.error || 'Failed to initialize payment.');
      }
      createdOrderId = orderData.orderId;

      // 2. Open Razorpay Checkout.
      const rzp = new (window as any).Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'VORTX Activewear',
        description: `Order ${orderData.orderNumber}`,
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: user?.fullName || '',
          email: user?.email || '',
          contact: addresses.find(a => a.id === selectedAddressId)?.phone || user?.phone || '',
        },
        theme: { color: '#000000' },
        handler: async (response: any) => {
          paymentSettled = true;
          try {
            // 3. Server verifies the signature, confirms with Razorpay and marks the order paid.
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
          } catch (err: any) {
            // Money may have been taken: do NOT cancel. The webhook will still confirm the order.
            setCheckoutError(
              `${err.message || 'We could not confirm your payment.'} If you were charged, your order ${orderData.orderNumber} will be confirmed automatically — do not pay again.`
            );
            setRazorpayLoading(false);
          }
        },
        modal: {
          ondismiss: async () => {
            if (paymentSettled) return;
            // Popup closed without paying: release the reserved stock.
            await supabase.rpc('cancel_my_pending_order', { p_order_id: createdOrderId });
            setCheckoutError('Payment was cancelled. You have not been charged.');
            setRazorpayLoading(false);
          },
        },
      });
      rzp.on('payment.failed', (resp: any) => {
        setCheckoutError(resp?.error?.description || 'Payment failed. You can try again.');
      });
      rzp.open();
    } catch (err: any) {
      if (createdOrderId && !paymentSettled) {
        await supabase.rpc('cancel_my_pending_order', { p_order_id: createdOrderId });
      }
      setCheckoutError(err.message || 'Error processing payment request.');
      setRazorpayLoading(false);
    }
  };

  return (
    <div className="py-12 bg-vortx-black min-h-screen text-vortx-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-wide mb-10 text-vortx-white">CHECKOUT</h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Left Columns - Delivery & Payment settings */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* 1. SHIPPING ADDRESS */}
            <div className="p-6 border border-vortx-white/10 bg-vortx-dark/30">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-sans text-sm font-bold tracking-wider text-vortx-white uppercase">1. DELIVERY DETAILS</h3>
                <button
                  onClick={() => setShowAddressModal(true)}
                  className="flex items-center gap-1 text-xs font-sans font-bold tracking-wider text-vortx-white border border-vortx-white/20 hover:bg-vortx-white hover:text-vortx-black px-3.5 py-2 transition"
                >
                  <Plus className="w-3.5 h-3.5" /> ADD NEW
                </button>
              </div>

              {addresses.length === 0 ? (
                <div className="text-center py-8 border border-dashed border-vortx-white/10 rounded">
                  <p className="text-xs text-vortx-gray mb-3">No delivery address saved yet.</p>
                  <button
                    onClick={() => setShowAddressModal(true)}
                    className="px-5 py-2.5 bg-vortx-white text-vortx-black font-sans text-xs font-bold tracking-wider hover:bg-vortx-white/90 transition"
                  >
                    ADD ADDRESS
                  </button>
                </div>
              ) : (
                <div role="radiogroup" aria-label="Saved delivery addresses" className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {addresses.map((addr) => (
                    <button
                      type="button"
                      key={addr.id}
                      role="radio"
                      aria-checked={selectedAddressId === addr.id}
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`w-full text-left p-4 border transition ${
                        selectedAddressId === addr.id
                          ? 'border-vortx-white bg-vortx-white/5'
                          : 'border-vortx-white/10 bg-vortx-black/35 hover:border-vortx-white/35'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-sans text-2xs font-bold tracking-widest text-vortx-white bg-vortx-white/10 px-2 py-0.5 uppercase">
                          {addr.type}
                        </span>
                        {selectedAddressId === addr.id && <Check className="w-4 h-4 text-vortx-white" />}
                      </div>
                      <p className="text-xs font-medium text-vortx-white">{addr.addressLine1}</p>
                      {addr.addressLine2 && <p className="text-xs text-vortx-gray mt-0.5">{addr.addressLine2}</p>}
                      <p className="text-xs text-vortx-gray mt-1">{addr.city}, {addr.state} - {addr.postalCode}</p>
                      <p className="text-xs text-vortx-gray font-mono font-medium mt-2">PHONE: {addr.phone}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 2. PAYMENT GATEWAYS */}
            <div className="p-6 border border-vortx-white/10 bg-vortx-dark/30 space-y-6">
              <h3 className="font-sans text-sm font-bold tracking-wider text-vortx-white uppercase">2. PAYMENT METHOD</h3>

              {/* Primary path — Card and UPI cover the large majority of orders,
                  so they lead at full visual weight. */}
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setPaymentMethod('card')}
                  className={`p-4 border flex flex-col items-center justify-center gap-2 font-sans text-xs font-bold tracking-wider transition ${
                    paymentMethod === 'card' ? 'border-vortx-white bg-vortx-white/5' : 'border-vortx-white/10 hover:border-vortx-white/30'
                  }`}
                >
                  <CreditCard className="w-5 h-5 text-vortx-white" />
                  <span>CREDIT/DEBIT CARD</span>
                </button>

                <button
                  onClick={() => setPaymentMethod('upi')}
                  className={`p-4 border flex flex-col items-center justify-center gap-2 font-sans text-xs font-bold tracking-wider transition ${
                    paymentMethod === 'upi' ? 'border-vortx-white bg-vortx-white/5' : 'border-vortx-white/10 hover:border-vortx-white/30'
                  }`}
                >
                  <Wallet className="w-5 h-5 text-vortx-white" />
                  <span>UPI</span>
                </button>
              </div>

              {/* Secondary path — recedes visually; still one tap away */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setPaymentMethod('netbanking')}
                  className={`px-3 py-2.5 border flex items-center justify-center gap-2 font-sans text-2xs font-semibold tracking-wide transition ${
                    paymentMethod === 'netbanking' ? 'border-vortx-white text-vortx-white' : 'border-vortx-white/10 text-vortx-gray hover:border-vortx-white/30 hover:text-vortx-white'
                  }`}
                >
                  <Landmark className="w-3.5 h-3.5" />
                  <span>NET BANKING</span>
                </button>

                <button
                  onClick={() => setPaymentMethod('cod')}
                  className={`px-3 py-2.5 border flex items-center justify-center gap-2 font-sans text-2xs font-semibold tracking-wide transition ${
                    paymentMethod === 'cod' ? 'border-vortx-white text-vortx-white' : 'border-vortx-white/10 text-vortx-gray hover:border-vortx-white/30 hover:text-vortx-white'
                  }`}
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>CASH ON DELIVERY</span>
                </button>
              </div>

              {paymentMethod !== 'cod' && (
                <div className="flex items-center gap-2 text-xs text-vortx-gray font-medium p-3 bg-vortx-white/5 border border-vortx-white/5">
                  <ShieldCheck className="w-4 h-4 text-vortx-white" />
                  <span>Payments are processed securely via Razorpay payment gateway interfaces.</span>
                </div>
              )}
            </div>

          </div>

          {/* Right Columns - Order list summaries */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 border border-vortx-white/10 bg-vortx-dark/30 space-y-4">
              <h3 className="font-sans text-base font-bold tracking-wider text-vortx-white uppercase border-b border-vortx-white/10 pb-4 mb-2">ORDER SUMMARY</h3>
              
              {/* Product brief lists */}
              <div className="max-h-60 overflow-y-auto space-y-3.5 pr-2">
                {cart.map((item) => (
                  <div key={item.variantId} className="flex gap-3 justify-between items-start text-sm font-medium">
                    <div className="min-w-0">
                      <p className="text-vortx-white truncate uppercase font-sans text-sm font-bold tracking-wide">{item.name}</p>
                      <p className="text-sm text-vortx-gray mt-0.5 font-mono">SIZE: {item.size} x {item.quantity}</p>
                    </div>
                    <span className="font-mono text-sm text-vortx-white font-bold whitespace-nowrap">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              {/* pricing calculations */}
              <div className="border-t border-vortx-white/10 pt-4 space-y-2.5 text-base text-vortx-gray font-medium">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono text-vortx-white">{formatPrice(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-vortx-white">
                    <span>Discount ({discountPercent}%)</span>
                    <span className="font-mono">-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="font-mono text-vortx-white">{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span>
                </div>
                <div className="flex justify-between border-t border-vortx-white/10 pt-3 text-lg font-bold text-vortx-white">
                  <span>TOTAL DUE</span>
                  <span className="font-mono text-lg">{formatPrice(total)}</span>
                </div>
              </div>

              {checkoutError && (
                <p className="text-sm font-bold text-vortx-red bg-vortx-red/10 border border-vortx-red/20 p-3 text-center">
                  {checkoutError}
                </p>
              )}

              <button
                onClick={handleOrderSubmission}
                disabled={razorpayLoading}
                className="w-full py-4 bg-vortx-white text-vortx-black font-sans text-base font-bold tracking-widest hover:bg-vortx-white/90 transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {razorpayLoading ? 'PROCESSING…' : paymentMethod === 'cod' ? 'CONFIRM ORDER' : 'PAY & PLACE ORDER'}
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* NEW ADDRESS MODAL POPUP */}
      <Modal open={showAddressModal} onClose={() => setShowAddressModal(false)} backdropClassName="bg-black/70 backdrop-blur-sm">
          <form onSubmit={handleAddNewAddress} className="relative w-full max-w-lg bg-vortx-dark border border-vortx-white/20 p-6 elevated space-y-4">
            <div className="flex justify-between items-center border-b border-vortx-white/10 pb-3">
              <span className="font-sans text-lg sm:text-xl font-bold tracking-wider text-vortx-white">ADD DELIVERY ADDRESS</span>
              <button type="button" onClick={() => setShowAddressModal(false)} className="text-vortx-gray hover:text-vortx-white transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="addr-type" className="block text-sm sm:text-base font-sans font-bold tracking-wider text-vortx-gray uppercase mb-1.5">ADDRESS TYPE</label>
                <select
                  id="addr-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="w-full bg-vortx-black border border-vortx-white/20 px-4 py-3 text-base text-vortx-white focus:outline-none focus:border-vortx-white font-sans font-bold tracking-wider"
                >
                  <option value="shipping">SHIPPING</option>
                  <option value="billing">BILLING</option>
                </select>
              </div>
              <div>
                <label htmlFor="addr-phone" className="block text-sm sm:text-base font-sans font-bold tracking-wider text-vortx-gray uppercase mb-1.5">PHONE NUMBER</label>
                <input
                  id="addr-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="DELIVERY CONTACT"
                  className="w-full bg-vortx-black border border-vortx-white/20 px-4 py-3 text-base text-vortx-white focus:outline-none focus:border-vortx-white font-mono placeholder:text-vortx-gray/30"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="addr-line1" className="block text-sm sm:text-base font-sans font-bold tracking-wider text-vortx-gray uppercase mb-1.5">ADDRESS LINE 1</label>
              <input
                id="addr-line1"
                type="text"
                value={addressLine1}
                onChange={(e) => setAddressLine1(e.target.value)}
                placeholder="HOUSE NO, BUILDING, ROAD"
                className="w-full bg-vortx-black border border-vortx-white/20 px-4 py-3 text-base text-vortx-white focus:outline-none focus:border-vortx-white font-mono placeholder:text-vortx-gray/30"
                required
              />
            </div>

            <div>
              <label htmlFor="addr-line2" className="block text-sm sm:text-base font-sans font-bold tracking-wider text-vortx-gray uppercase mb-1.5">ADDRESS LINE 2 (OPTIONAL)</label>
              <input
                id="addr-line2"
                type="text"
                value={addressLine2}
                onChange={(e) => setAddressLine2(e.target.value)}
                placeholder="LOCALITY, AREA, LANDMARK"
                className="w-full bg-vortx-black border border-vortx-white/20 px-4 py-3 text-base text-vortx-white focus:outline-none focus:border-vortx-white font-mono placeholder:text-vortx-gray/30"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label htmlFor="addr-city" className="block text-sm sm:text-base font-sans font-bold tracking-wider text-vortx-gray uppercase mb-1.5">CITY</label>
                <input
                  id="addr-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="CITY"
                  className="w-full bg-vortx-black border border-vortx-white/20 px-4 py-3 text-base text-vortx-white focus:outline-none focus:border-vortx-white font-mono placeholder:text-vortx-gray/30"
                  required
                />
              </div>
              <div>
                <label htmlFor="addr-state" className="block text-sm sm:text-base font-sans font-bold tracking-wider text-vortx-gray uppercase mb-1.5">STATE</label>
                <input
                  id="addr-state"
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="STATE"
                  className="w-full bg-vortx-black border border-vortx-white/20 px-4 py-3 text-base text-vortx-white focus:outline-none focus:border-vortx-white font-mono placeholder:text-vortx-gray/30"
                  required
                />
              </div>
              <div>
                <label htmlFor="addr-postal" className="block text-sm sm:text-base font-sans font-bold tracking-wider text-vortx-gray uppercase mb-1.5">PINCODE</label>
                <input
                  id="addr-postal"
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="PINCODE"
                  className="w-full bg-vortx-black border border-vortx-white/20 px-4 py-3 text-base text-vortx-white focus:outline-none focus:border-vortx-white font-mono placeholder:text-vortx-gray/30"
                  required
                />
              </div>
            </div>

            {addressError && (
              <p className="text-sm font-bold text-vortx-red bg-vortx-red/10 border border-vortx-red/20 p-3 text-center">
                {addressError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-4.5 bg-vortx-white text-vortx-black font-sans text-base font-bold tracking-widest hover:bg-vortx-white/95 transition uppercase"
            >
              SAVE ADDRESS
            </button>
          </form>
      </Modal>


    </div>
  );
}
