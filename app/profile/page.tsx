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
      return 'bg-accent/10 text-accent border-accent/35';
    }
    if (stepIdx <= currentIdx) {
      return 'bg-ink text-surface border-ink';
    }
    return 'border-hairline text-ink-secondary bg-surface';
  };

  const getStatusTone = (status: Order['status']) => {
    if (status === 'delivered') return 'success' as const;
    if (status === 'cancelled') return 'signal' as const;
    if (status === 'shipped' || status === 'paid') return 'outline' as const;
    return 'muted' as const;
  };

  return (
    <div className="bg-canvas min-h-screen text-ink pb-20">
      <section className="border-b border-hairline bg-surface py-12 sm:py-14">
        <div className="vortx-container flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-1">
            <p className="font-mono text-2xs font-semibold tracking-[0.22em] uppercase text-ink-secondary">
              Athlete Account
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-black uppercase tracking-tight text-ink">
              {user.fullName || 'My Account'}
            </h1>
            <p className="text-sm text-ink-secondary">{user.email}</p>
          </div>
          <Button type="button" variant="secondary" size="md" onClick={logout}>
            <LogOut className="w-3.5 h-3.5" />
            <span>Log Out</span>
          </Button>
        </div>
      </section>

      <div className="vortx-container pt-10 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: PROFILE & ADDRESSES */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-xl border border-hairline bg-surface space-y-5">
              <h2 className="text-sm font-semibold text-ink border-b border-hairline pb-3">
                Profile Details
              </h2>
              <dl className="space-y-3.5 text-sm">
                <div>
                  <dt className="text-xs text-ink-secondary">Full Name</dt>
                  <dd className="text-ink font-medium mt-0.5">{user.fullName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-secondary">Email</dt>
                  <dd className="text-ink mt-0.5">{user.email}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-secondary">Phone</dt>
                  <dd className="text-ink tabular-nums mt-0.5">{user.phone || 'Not added'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-secondary">Account Role</dt>
                  <dd className="mt-1">
                    <Badge tone="muted" className="capitalize">
                      {user.role}
                    </Badge>
                  </dd>
                </div>
              </dl>
            </div>

            <div className="p-6 rounded-xl border border-hairline bg-surface space-y-5">
              <div className="flex items-center justify-between border-b border-hairline pb-3">
                <h2 className="text-sm font-semibold text-ink">Saved Addresses</h2>
                <span className="text-xs text-ink-secondary tabular-nums">({addresses.length})</span>
              </div>

              {addresses.length === 0 ? (
                <div className="py-6 text-center space-y-2">
                  <MapPin className="w-5 h-5 text-ink-secondary/50 mx-auto" />
                  <p className="text-xs text-ink-secondary">
                    Addresses you add during checkout will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="p-4 rounded-lg bg-canvas border border-hairline space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <Badge tone="muted" className="capitalize">
                          {addr.type}
                        </Badge>
                        <button
                          type="button"
                          onClick={() => deleteAddress(addr.id)}
                          aria-label="Delete address"
                          className="text-ink-secondary hover:text-accent transition-colors p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-sm font-medium text-ink pt-1">{addr.addressLine1}</p>
                      {addr.addressLine2 && (
                        <p className="text-xs text-ink-secondary">{addr.addressLine2}</p>
                      )}
                      <p className="text-xs text-ink-secondary">
                        {addr.city}, {addr.state} — {addr.postalCode}
                      </p>
                      <p className="text-xs text-ink-secondary tabular-nums pt-1">
                        +91 {addr.phone}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: ORDER HISTORY */}
          <div id="orders" className="lg:col-span-8 scroll-mt-28 space-y-6">
            <div className="p-6 sm:p-8 rounded-xl border border-hairline bg-surface space-y-6">
              <div className="flex items-center justify-between border-b border-hairline pb-4">
                <h2 className="text-base sm:text-lg font-semibold text-ink">
                  Orders &amp; Tracking
                </h2>
                <span className="text-xs text-ink-secondary tabular-nums">({orders.length})</span>
              </div>

              {orders.length === 0 ? (
                <EmptyState
                  icon={<ClipboardList className="w-8 h-8 stroke-[1.25]" />}
                  title="No orders yet"
                  description="Once you place an order, you can track dispatch milestones and courier details here."
                  action={{ label: 'Shop Collection', href: '/shop' }}
                />
              ) : (
                <div className="space-y-4">
                  {orders.map((ord) => {
                    const isOpen = selectedOrder?.id === ord.id;
                    return (
                      <div
                        key={ord.id}
                        className={`rounded-lg border transition-colors ${
                          isOpen
                            ? 'border-ink bg-canvas'
                            : 'border-hairline bg-canvas/50 hover:border-ink/30'
                        }`}
                      >
                        <div className="p-4 sm:p-5 space-y-4">
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-b border-hairline pb-4">
                            <div>
                              <span className="text-xs text-ink-secondary block">Order</span>
                              <span className="text-sm font-medium text-ink tabular-nums">
                                {ord.orderNumber}
                              </span>
                            </div>
                            <div>
                              <span className="text-xs text-ink-secondary block">Placed</span>
                              <span className="text-sm text-ink tabular-nums">
                                {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                })}
                              </span>
                            </div>
                            <div>
                              <span className="text-xs text-ink-secondary block">Total</span>
                              <span className="text-sm font-medium text-ink tabular-nums">
                                {formatPrice(ord.totalAmount)}
                              </span>
                            </div>
                            <div>
                              <span className="text-xs text-ink-secondary block mb-1">Status</span>
                              <Badge tone={getStatusTone(ord.status)} className="capitalize">
                                {ord.status}
                              </Badge>
                            </div>
                          </div>

                          <div className="space-y-3">
                            {ord.items.map((item) => (
                              <div
                                key={item.id}
                                className="flex items-center justify-between gap-3"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className="relative w-11 h-14 rounded bg-muted flex-shrink-0 overflow-hidden">
                                    {item.imageUrl && (
                                      <Image
                                        src={item.imageUrl}
                                        alt={item.productName}
                                        fill
                                        sizes="44px"
                                        className="object-cover object-top"
                                      />
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-sm font-medium text-ink truncate">
                                      {item.productName}
                                    </p>
                                    <p className="text-xs text-ink-secondary">
                                      Size {item.size} · Qty {item.quantity}
                                    </p>
                                  </div>
                                </div>
                                <span className="text-sm text-ink tabular-nums whitespace-nowrap">
                                  {formatPrice(item.unitPrice * item.quantity)}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3.5">
                            <button
                              type="button"
                              onClick={() => setSelectedOrder(isOpen ? null : ord)}
                              className="text-xs font-medium text-ink underline underline-offset-4 hover:text-ink/75"
                            >
                              {isOpen ? 'Hide tracking details' : 'Track shipment timeline'}
                            </button>

                            {ord.status === 'delivered' && ord.items[0] && (
                              <Button
                                type="button"
                                variant="secondary"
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
                            <div className="mt-2 p-5 rounded-lg bg-surface border border-hairline space-y-6">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border-b border-hairline pb-4">
                                <div className="space-y-1">
                                  <span className="text-ink-secondary block">
                                    Shipping Destination
                                  </span>
                                  <p className="text-ink font-medium">
                                    {ord.shippingAddress.addressLine1}
                                  </p>
                                  <p className="text-ink-secondary">
                                    {ord.shippingAddress.city}, {ord.shippingAddress.state} —{' '}
                                    {ord.shippingAddress.postalCode}
                                  </p>
                                </div>
                                <div className="space-y-1">
                                  <span className="text-ink-secondary block">Courier Details</span>
                                  <p className="text-ink font-medium">
                                    {ord.courierName || 'Courier assignment pending'}
                                  </p>
                                  <p className="text-ink-secondary tabular-nums">
                                    AWB: {ord.trackingNumber || 'Pending dispatch'}
                                  </p>
                                </div>
                              </div>

                              <div className="grid grid-cols-4 gap-2 relative">
                                <div className="absolute top-[15px] left-[12%] right-[12%] h-[1px] bg-hairline z-0" />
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
                                      className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-semibold tabular-nums transition ${getStatusStepClass(
                                        ord.status,
                                        milestone.key
                                      )}`}
                                    >
                                      {milestone.step}
                                    </div>
                                    <span className="text-xs font-medium text-ink">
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

        {/* SAVED WISHLIST */}
        <section className="pt-8 border-t border-hairline space-y-6">
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-ink">
              Saved Wishlist
            </h2>
            <span className="text-sm text-ink-secondary tabular-nums">
              ({wishlistProducts.length})
            </span>
          </div>

          {wishlistProducts.length === 0 ? (
            <EmptyState
              icon={<Heart className="w-7 h-7 stroke-[1.25]" />}
              title="No saved items yet"
              description="Tap the heart icon on any piece to save it here for later."
              action={{ label: 'Browse Shop', href: '/shop' }}
            />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6">
              {wishlistProducts.map((prod) => (
                <ProductCard key={prod.id} product={prod} />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* ORDER CONFIRMATION MODAL */}
      <Modal open={showSuccessModal} onClose={() => setShowSuccessModal(false)}>
        <div className="w-full max-w-md rounded-xl bg-surface border border-hairline p-8 text-center elevated space-y-5 relative">
          <button
            type="button"
            onClick={() => setShowSuccessModal(false)}
            aria-label="Close modal"
            className="absolute top-4 right-4 p-1 rounded-md text-ink-secondary hover:text-ink transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="w-12 h-12 rounded-full bg-vortx-success/12 text-vortx-success flex items-center justify-center mx-auto">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-ink-secondary">Order Confirmed</p>
            <h3 className="text-2xl font-semibold tracking-[-0.02em] text-ink">
              Thank you for your order
            </h3>
            <p className="text-sm text-ink-secondary leading-relaxed">
              We&apos;ve sent confirmation details to your email and will notify you as soon as it
              dispatches.
            </p>
          </div>
          <div className="rounded-lg border border-hairline p-3.5 bg-canvas text-sm font-semibold tabular-nums text-ink select-all">
            Reference: {successOrderNum}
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

      {/* REVIEW MODAL */}
      <Modal open={Boolean(reviewProductId)} onClose={() => setReviewProductId('')}>
        <form
          onSubmit={handleReviewSubmission}
          className="w-full max-w-md rounded-xl bg-surface border border-hairline p-6 sm:p-8 elevated space-y-5"
        >
          <div className="flex justify-between items-start border-b border-hairline pb-4">
            <div className="min-w-0 pr-4">
              <span className="text-xs text-ink-secondary block">Product Review</span>
              <span className="text-base font-semibold text-ink block truncate mt-0.5">
                {reviewProductName}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setReviewProductId('')}
              aria-label="Close review modal"
              className="p-1 rounded-md text-ink-secondary hover:text-ink transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {reviewSubmitted ? (
            <div className="py-10 flex flex-col items-center text-center space-y-2.5">
              <Package className="w-8 h-8 text-vortx-success" />
              <p className="text-base font-semibold text-ink">Review Submitted</p>
              <p className="text-xs text-ink-secondary">Thank you for sharing your feedback.</p>
            </div>
          ) : (
            <>
              <div>
                <span
                  id="review-rating-label"
                  className="block text-xs font-medium text-ink-secondary mb-2"
                >
                  Rating
                </span>
                <div role="radiogroup" aria-labelledby="review-rating-label" className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      role="radio"
                      aria-checked={star === reviewRating}
                      aria-label={`${star} star${star > 1 ? 's' : ''}`}
                      onClick={() => setReviewRating(star)}
                      className="p-1 text-ink-secondary hover:text-ink transition-colors"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= reviewRating ? 'fill-current text-ink' : 'text-ink-secondary/35'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="review-comment"
                  className="block text-xs font-medium text-ink-secondary mb-1.5"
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
                  className="w-full rounded-lg bg-canvas border border-hairline p-3.5 text-sm text-ink focus:outline-none focus:border-ink/45 placeholder:text-ink-secondary/60"
                  required
                />
                {reviewError && <p className="text-xs text-accent mt-2">{reviewError}</p>}
              </div>

              <Button type="submit" variant="primary" size="lg" fullWidth>
                <span>Submit Review</span>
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
        <div className="min-h-[60vh] bg-canvas flex items-center justify-center">
          <div className="w-7 h-7 border-2 border-hairline border-t-ink rounded-full animate-spin" />
        </div>
      }
    >
      <ProfilePageContent />
    </Suspense>
  );
}
