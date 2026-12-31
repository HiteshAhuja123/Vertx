'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import {
  ClipboardList,
  CheckCircle,
  Package,
  Send,
  X,
  Star,
  Heart,
  LogOut,
  MapPin,
  Trash2,
} from 'lucide-react';
import { useStore, type Order } from '@/components/StoreContext';
import { createReview, fetchSupabaseProducts } from '@/lib/supabase';
import { formatPrice } from '@/products';
import { logAutomation } from '@/lib/email';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { ProductCard, type ProductCardProduct } from '@/components/commerce/ProductCard';

function ProfilePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialOrderNum = searchParams?.get('order') || '';
  const [showSuccessModal, setShowSuccessModal] = useState(Boolean(initialOrderNum));
  const [successOrderNum] = useState(initialOrderNum);

  const { user, orders, addresses, wishlist, deleteAddress, logout } = useStore();

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [allCatalogProducts, setAllCatalogProducts] = useState<ProductCardProduct[]>([]);

  const [reviewProductId, setReviewProductId] = useState('');
  const [reviewProductName, setReviewProductName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    if (!user) {
      router.push('/auth');
    }
  }, [user, router]);

  useEffect(() => {
    if (initialOrderNum && typeof window !== 'undefined') {
      window.history.replaceState({}, '', '/profile');
    }
  }, [initialOrderNum]);

  useEffect(() => {
    let active = true;
    const loadCatalog = async () => {
      try {
        const all = await fetchSupabaseProducts();
        if (active && Array.isArray(all)) setAllCatalogProducts(all);
      } catch {
        // Keep empty on failure
      }
    };
    loadCatalog();
    return () => {
      active = false;
    };
  }, []);

  const wishlistProducts = useMemo(
    () => allCatalogProducts.filter((p) => wishlist.includes(p.id)),
    [allCatalogProducts, wishlist]
  );

  if (!user) return null;

  const handleReviewSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError('');

    if (!reviewComment.trim()) {
      setReviewError('Review comment is required.');
      return;
    }
    if (reviewComment.trim().length < 10) {
      setReviewError('Review comment must be at least 10 characters long.');
      return;
    }

    try {
      await createReview(user.id, reviewProductId, reviewRating, reviewComment);
      logAutomation(
        'EMAIL',
        `Review Received: User ${user.email} submitted review on product: ${reviewProductName}`
      );
      setReviewSubmitted(true);
      setTimeout(() => {
        setReviewProductId('');
        setReviewComment('');
        setReviewSubmitted(false);
      }, 1800);
    } catch (err: unknown) {
      setReviewError(err instanceof Error ? err.message : 'Failed to submit review.');
    }
  };

  const getStatusStepClass = (orderStatus: Order['status'], step: string) => {
    const steps = ['pending', 'paid', 'shipped', 'delivered'];
    const currentIdx = steps.indexOf(orderStatus);
    const stepIdx = steps.indexOf(step);

    if (orderStatus === 'cancelled') {
      return 'bg-vortx-red/15 text-vortx-red border-vortx-red/40';
    }
    if (stepIdx <= currentIdx) {
      return 'bg-vortx-white text-vortx-black border-vortx-white';
    }
    return 'border-vortx-white/20 text-vortx-gray bg-vortx-black';
  };

  const getStatusTone = (status: Order['status']) => {
    if (status === 'delivered') return 'success' as const;
    if (status === 'cancelled') return 'signal' as const;
    if (status === 'shipped' || status === 'paid') return 'solid' as const;
    return 'outline' as const;
  };

  return (
    <div className="bg-vortx-black min-h-screen text-vortx-white pb-20">
      <section className="border-b border-vortx-white/10 bg-vortx-dark/40 py-10 sm:py-14">
        <div className="vortx-container flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-2">
            <p className="font-mono text-2xs uppercase tracking-[0.22em] text-vortx-gray">
              Athlete Account
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight uppercase text-vortx-white">
              {user.fullName || 'My Account'}
            </h1>
            <p className="font-mono text-xs text-vortx-gray">{user.email}</p>
          </div>
          <Button type="button" variant="outline" size="md" onClick={logout}>
            <LogOut className="w-3.5 h-3.5" />
            <span>Log Out</span>
          </Button>
        </div>
      </section>

      <div className="vortx-container pt-10 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 border border-vortx-white/12 bg-vortx-dark/45 space-y-5">
              <h2 className="font-display text-sm font-extrabold tracking-widest uppercase text-vortx-white border-b border-vortx-white/10 pb-3">
                Profile Details
              </h2>
              <dl className="space-y-4 text-sm">
                <div>
                  <dt className="font-mono text-3xs uppercase tracking-widest text-vortx-gray">
                    Full Name
                  </dt>
                  <dd className="text-vortx-white font-medium mt-0.5">{user.fullName}</dd>
                </div>
                <div>
                  <dt className="font-mono text-3xs uppercase tracking-widest text-vortx-gray">
                    Email
                  </dt>
                  <dd className="text-vortx-white font-mono text-xs mt-0.5">{user.email}</dd>
                </div>
                <div>
                  <dt className="font-mono text-3xs uppercase tracking-widest text-vortx-gray">
                    Phone
                  </dt>
                  <dd className="text-vortx-white font-mono text-xs mt-0.5">
                    {user.phone || 'Not added'}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-3xs uppercase tracking-widest text-vortx-gray">
                    Account Role
                  </dt>
                  <dd className="mt-1">
                    <Badge tone="muted">{user.role}</Badge>
                  </dd>
                </div>
              </dl>
            </div>

            <div className="p-6 border border-vortx-white/12 bg-vortx-dark/45 space-y-5">
              <div className="flex items-center justify-between border-b border-vortx-white/10 pb-3">
                <h2 className="font-display text-sm font-extrabold tracking-widest uppercase text-vortx-white">
                  Saved Addresses
                </h2>
                <span className="font-mono text-xs text-vortx-gray">({addresses.length})</span>
              </div>

              {addresses.length === 0 ? (
                <div className="py-6 text-center space-y-2">
                  <MapPin className="w-5 h-5 text-vortx-gray/40 mx-auto" />
                  <p className="text-xs text-vortx-gray">
                    Addresses you add during checkout will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="p-4 bg-vortx-black/60 border border-vortx-white/10 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <Badge tone="muted">{addr.type}</Badge>
                        <button
                          type="button"
                          onClick={() => deleteAddress(addr.id)}
                          aria-label="Delete address"
                          className="text-vortx-gray hover:text-vortx-red transition p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-sm font-medium text-vortx-white pt-1">
                        {addr.addressLine1}
                      </p>
                      {addr.addressLine2 && (
                        <p className="text-xs text-vortx-gray">{addr.addressLine2}</p>
                      )}
                      <p className="text-xs text-vortx-gray">
                        {addr.city}, {addr.state} — {addr.postalCode}
                      </p>
                      <p className="font-mono text-2xs text-vortx-gray pt-1">
                        +91 {addr.phone}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div id="orders" className="lg:col-span-8 scroll-mt-28 space-y-6">
            <div className="p-6 sm:p-8 border border-vortx-white/12 bg-vortx-dark/45 space-y-6">
              <div className="flex items-center justify-between border-b border-vortx-white/10 pb-4">
                <h2 className="font-display text-base sm:text-lg font-extrabold tracking-wide uppercase text-vortx-white">
                  Order History &amp; Tracking
                </h2>
                <span className="font-mono text-xs text-vortx-gray">({orders.length})</span>
              </div>

              {orders.length === 0 ? (
                <EmptyState
                  icon={<ClipboardList className="w-9 h-9 stroke-[1.25]" />}
                  title="No Orders Yet"
                  description="Once you place an order, you can track dispatch milestones and courier details here."
                  action={{ label: 'Explore Collection', href: '/shop' }}
                />
              ) : (
                <div className="space-y-4">
                  {orders.map((ord) => {
                    const isOpen = selectedOrder?.id === ord.id;
                    return (
                      <div
                        key={ord.id}
                        className={`border transition-colors ${
                          isOpen
                            ? 'border-vortx-white bg-vortx-white/[0.03]'
                            : 'border-vortx-white/12 bg-vortx-black/50 hover:border-vortx-white/25'
                        }`}
                      >
                        <div className="p-4 sm:p-5 space-y-4">
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-b border-vortx-white/10 pb-4">
                            <div>
                              <span className="font-mono text-3xs uppercase tracking-widest text-vortx-gray block">
                                Order No
                              </span>
                              <span className="font-mono text-xs sm:text-sm font-semibold text-vortx-white">
                                {ord.orderNumber}
                              </span>
                            </div>
                            <div>
                              <span className="font-mono text-3xs uppercase tracking-widest text-vortx-gray block">
                                Placed
                              </span>
                              <span className="font-mono text-xs sm:text-sm text-vortx-white">
                                {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                })}
                              </span>
                            </div>
                            <div>
                              <span className="font-mono text-3xs uppercase tracking-widest text-vortx-gray block">
                                Total
                              </span>
                              <span className="font-mono text-xs sm:text-sm font-semibold text-vortx-white">
                                {formatPrice(ord.totalAmount)}
                              </span>
                            </div>
                            <div>
                              <span className="font-mono text-3xs uppercase tracking-widest text-vortx-gray block mb-1">
                                Status
                              </span>
                              <Badge tone={getStatusTone(ord.status)}>{ord.status}</Badge>
                            </div>
                          </div>

                          <div className="space-y-3">
                            {ord.items.map((item) => (
                              <div
                                key={item.id}
                                className="flex items-center justify-between gap-3"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className="relative w-11 h-14 bg-vortx-gray-dark border border-vortx-white/10 flex-shrink-0 overflow-hidden">
                                    {item.imageUrl && (
                                      <Image
                                        src={item.imageUrl}
                                        alt={item.productName}
                                        fill
                                        sizes="44px"
                                        className="object-cover"
                                      />
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="font-sans text-xs sm:text-sm font-semibold text-vortx-white uppercase truncate">
                                      {item.productName}
                                    </p>
                                    <p className="font-mono text-2xs text-vortx-gray uppercase">
                                      Size {item.size} · Qty {item.quantity}
                                    </p>
                                  </div>
                                </div>
                                <span className="font-mono text-xs sm:text-sm text-vortx-white whitespace-nowrap">
                                  {formatPrice(item.unitPrice * item.quantity)}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-vortx-white/10 pt-3.5">
                            <button
                              type="button"
                              onClick={() => setSelectedOrder(isOpen ? null : ord)}
                              className="font-mono text-2xs font-semibold uppercase tracking-widest text-vortx-white underline underline-offset-4 hover:text-vortx-white/80"
                            >
                              {isOpen ? 'Hide Tracking Details' : 'Track Shipment Timeline'}
                            </button>

                            {ord.status === 'delivered' && ord.items[0] && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setReviewProductId(ord.items[0].productId);
                                  setReviewProductName(ord.items[0].productName);
                                }}
                              >
                                Leave Review
                              </Button>
                            )}
                          </div>

                          {isOpen && (
                            <div className="mt-2 p-5 bg-vortx-black border border-vortx-white/12 space-y-6">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border-b border-vortx-white/10 pb-4">
                                <div className="space-y-1">
                                  <span className="font-mono text-3xs uppercase tracking-widest text-vortx-gray block">
                                    Shipping Destination
                                  </span>
                                  <p className="text-vortx-white font-medium">
                                    {ord.shippingAddress.addressLine1}
                                  </p>
                                  <p className="text-vortx-gray">
                                    {ord.shippingAddress.city}, {ord.shippingAddress.state} —{' '}
                                    {ord.shippingAddress.postalCode}
                                  </p>
                                </div>
                                <div className="space-y-1">
                                  <span className="font-mono text-3xs uppercase tracking-widest text-vortx-gray block">
                                    Courier Details
                                  </span>
                                  <p className="text-vortx-white font-medium">
                                    {ord.courierName || 'Courier assignment pending'}
                                  </p>
                                  <p className="font-mono text-vortx-gray">
                                    AWB: {ord.trackingNumber || 'Pending dispatch'}
                                  </p>
                                </div>
                              </div>

                              <div className="grid grid-cols-4 gap-2 relative">
                                <div className="absolute top-[15px] left-[12%] right-[12%] h-[1px] bg-vortx-white/15 z-0" />
                                {[
                                  { key: 'pending', label: 'Ordered', step: '1' },
                                  { key: 'paid', label: 'Confirmed', step: '2' },
                                  { key: 'shipped', label: 'Shipped', step: '3' },
                                  { key: 'delivered', label: 'Delivered', step: '4' },
                                ].map((milestone) => (
                                  <div
                                    key={milestone.key}
                                    className="flex flex-col items-center text-center z-10 space-y-2"
                                  >
                                    <div
                                      className={`w-8 h-8 border-2 flex items-center justify-center text-xs font-mono font-bold transition ${getStatusStepClass(
                                        ord.status,
                                        milestone.key
                                      )}`}
                                    >
                                      {milestone.step}
                                    </div>
                                    <span className="font-mono text-3xs font-semibold uppercase tracking-wider text-vortx-white">
                                      {milestone.label}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        <section className="pt-8 border-t border-vortx-white/10 space-y-6">
          <div className="flex items-center gap-2.5">
            <Heart className="w-4 h-4 text-vortx-red fill-current" />
            <h2 className="font-display text-xl sm:text-2xl font-extrabold uppercase tracking-tight text-vortx-white">
              Saved Wishlist
            </h2>
            <span className="font-mono text-xs text-vortx-gray">({wishlistProducts.length})</span>
          </div>

          {wishlistProducts.length === 0 ? (
            <EmptyState
              icon={<Heart className="w-8 h-8 stroke-[1.25]" />}
              title="No Saved Items Yet"
              description="Tap the heart icon on any VORTX piece to bookmark it for your next drop."
              action={{ label: 'Browse Catalog', href: '/shop' }}
            />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
              {wishlistProducts.map((prod) => (
                <ProductCard key={prod.id} product={prod} />
              ))}
            </div>
          )}
        </section>
      </div>

      <Modal open={showSuccessModal} onClose={() => setShowSuccessModal(false)}>
        <div className="w-full max-w-md bg-vortx-dark border border-vortx-white/15 p-8 text-center elevated space-y-5 relative">
          <button
            type="button"
            onClick={() => setShowSuccessModal(false)}
            aria-label="Close modal"
            className="absolute top-4 right-4 text-vortx-gray hover:text-vortx-white transition"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="w-12 h-12 border border-vortx-success text-vortx-success flex items-center justify-center mx-auto">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <p className="font-mono text-2xs uppercase tracking-[0.22em] text-vortx-gray">
              Order Confirmed
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-black uppercase text-vortx-white">
              Welcome To VORTX
            </h3>
            <p className="text-sm text-vortx-gray leading-relaxed">
              Your order is confirmed. We&apos;ve sent confirmation details to your email and will notify you as soon as it ships.
            </p>
          </div>
          <div className="border border-dashed border-vortx-white/25 p-4 bg-vortx-black font-mono text-sm font-bold text-vortx-white tracking-widest uppercase select-all">
            REF: {successOrderNum}
          </div>
          <Button
            type="button"
            variant="primary"
            size="lg"
            fullWidth
            onClick={() => setShowSuccessModal(false)}
          >
            View Order Status
          </Button>
        </div>
      </Modal>

      <Modal open={Boolean(reviewProductId)} onClose={() => setReviewProductId('')}>
        <form
          onSubmit={handleReviewSubmission}
          className="w-full max-w-md bg-vortx-dark border border-vortx-white/15 p-6 sm:p-8 elevated space-y-5"
        >
          <div className="flex justify-between items-start border-b border-vortx-white/10 pb-4">
            <div className="min-w-0 pr-4">
              <span className="font-mono text-3xs uppercase tracking-widest text-vortx-gray block">
                Athlete Feedback
              </span>
              <span className="font-display text-base font-extrabold uppercase text-vortx-white block truncate mt-0.5">
                {reviewProductName}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setReviewProductId('')}
              aria-label="Close review modal"
              className="text-vortx-gray hover:text-vortx-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {reviewSubmitted ? (
            <div className="py-10 flex flex-col items-center text-center space-y-2.5">
              <Package className="w-8 h-8 text-vortx-success" />
              <p className="font-display text-base font-bold uppercase text-vortx-white">
                Review Submitted
              </p>
              <p className="text-xs text-vortx-gray">Thank you for sharing your feedback.</p>
            </div>
          ) : (
            <>
              <div>
                <span
                  id="review-rating-label"
                  className="block font-mono text-2xs uppercase tracking-widest text-vortx-gray mb-2"
                >
                  Rating
                </span>
                <div role="radiogroup" aria-labelledby="review-rating-label" className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      role="radio"
                      aria-checked={star === reviewRating}
                      aria-label={`${star} star${star > 1 ? 's' : ''}`}
                      onClick={() => setReviewRating(star)}
                      className="p-1 text-vortx-gray hover:text-vortx-white transition"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= reviewRating
                            ? 'fill-current text-vortx-white'
                            : 'text-vortx-gray/35'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="review-comment"
                  className="block font-mono text-2xs uppercase tracking-widest text-vortx-gray mb-2"
                >
                  Your Experience
                </label>
                <textarea
                  id="review-comment"
                  rows={4}
                  value={reviewComment}
                  onChange={(e) => {
                    setReviewComment(e.target.value);
                    if (reviewError) setReviewError('');
                  }}
                  placeholder="How does the fit, feel, and performance hold up during training?"
                  className="w-full bg-vortx-black border border-vortx-white/20 p-3.5 text-sm text-vortx-white focus:outline-none focus:border-vortx-white placeholder:text-vortx-gray/45"
                  required
                />
                {reviewError && (
                  <p className="text-xs text-vortx-red mt-2 font-medium">{reviewError}</p>
                )}
              </div>

              <Button type="submit" variant="primary" size="lg" fullWidth>
                <span>Submit Feedback</span>
                <Send className="w-3.5 h-3.5" />
              </Button>
            </>
          )}
        </form>
      </Modal>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] bg-vortx-black flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-vortx-white/20 border-t-vortx-white rounded-full animate-spin" />
        </div>
      }
    >
      <ProfilePageContent />
    </Suspense>
  );
}
