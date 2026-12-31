'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Star,
  ChevronLeft,
  ChevronRight,
  Truck,
  RotateCcw,
  ShieldCheck,
  Package,
  Check,
} from 'lucide-react';
import { fetchSupabaseProducts, fetchReviews } from '@/lib/supabase';
import { useStore } from '@/components/StoreContext';
import { formatPrice } from '@/products';
import { BUSINESS } from '@/lib/business';
import { ProductGridSkeleton } from '@/components/ProductSkeleton';
import { ProductCard, type ProductCardProduct } from '@/components/commerce/ProductCard';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ButtonLink } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { FadeIn, VORTX_EASE } from '@/components/ui/Motion';
import { AmbientVideo } from '@/components/ui/AmbientVideo';
import { getColorHex } from '@/lib/design';

const CAMPAIGN_REELS = [
  {
    index: '01',
    title: 'Engineered To Move',
    subtitle: 'Second-skin compression & clean chest mark',
    video: '/videos/vortx-athlete-walk.mp4',
    poster: '/videos/vortx-athlete-walk.jpg',
    href: '/shop?category=tops',
  },
  {
    index: '02',
    title: 'Built Under Load',
    subtitle: 'VORTX 2-in-1 Shorts · supportive inner liner',
    video: '/videos/vortx-shorts-squat.mp4',
    poster: '/videos/vortx-shorts-squat.jpg',
    href: '/product/vortx-2-in-1-shorts',
  },
  {
    index: '03',
    title: 'Hybrid Conditioning',
    subtitle: 'Four-way stretch outer shell with mobility slits',
    video: '/videos/vortx-shorts-action.mp4',
    poster: '/videos/vortx-shorts-action.jpg',
    href: '/product/vortx-2-in-1-shorts',
  },
];

const CATEGORIES = [
  {
    index: '01',
    label: 'Tops',
    caption: 'Oversized heavyweight tees',
    value: 'tops',
    image: '/images/products/oversized-tee-black-1.jpg',
  },
  {
    index: '02',
    label: 'Bottoms',
    caption: 'Relaxed joggers & 2-in-1 shorts',
    value: 'bottoms',
    image: '/images/products/joggers-sand-1.jpg',
  },
  {
    index: '03',
    label: 'Cut Sleeves',
    caption: 'Unrestricted mobility tanks',
    value: 'cut-sleeves',
    image: '/images/products/cut-sleeves-black-2.jpg',
  },
];

const TRUST_ITEMS = [
  {
    icon: Truck,
    title: `Free Shipping > ₹${BUSINESS.freeShippingAbove.toLocaleString('en-IN')}`,
    subtitle: `Flat ₹${BUSINESS.shippingFee} across India`,
  },
  {
    icon: RotateCcw,
    title: `${BUSINESS.returnWindowDays}-Day Easy Returns`,
    subtitle: 'Hassle-free exchanges',
  },
  {
    icon: Package,
    title: `Dispatched in ${BUSINESS.dispatchDays}`,
    subtitle: `Delivered in ${BUSINESS.deliveryDays}`,
  },
  {
    icon: ShieldCheck,
    title: 'Razorpay Secured',
    subtitle: 'UPI, Cards, Net Banking & COD',
  },
];

export interface ReviewItem {
  id?: string;
  rating: number;
  comment: string;
  user_name?: string;
}

interface HomeClientProps {
  initialProducts: ProductCardProduct[];
  initialReviews: ReviewItem[];
}

export default function HomeClient({
  initialProducts,
  initialReviews,
}: HomeClientProps) {
  const { preOrderMode } = useStore();
  const [products, setProducts] = useState<ProductCardProduct[]>(initialProducts);
  const [isLoadingProducts, setIsLoadingProducts] = useState(initialProducts.length === 0);
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [currentReviewIndex, setCurrentReviewIndex] = useState(0);

  const [rosterEmail, setRosterEmail] = useState('');
  const [rosterSubscribed, setRosterSubscribed] = useState(false);
  const [rosterLoading, setRosterLoading] = useState(false);
  const [rosterError, setRosterError] = useState('');

  // Client fallback ONLY if SSR returned empty (e.g. local mock mode)
  useEffect(() => {
    if (initialProducts.length > 0) return;
    let active = true;
    const loadFallback = async () => {
      try {
        const [prods, revs] = await Promise.all([
          fetchSupabaseProducts(),
          fetchReviews(),
        ]);
        if (!active) return;
        if (Array.isArray(prods)) setProducts(prods);
        if (Array.isArray(revs)) setReviews(revs);
      } finally {
        if (active) setIsLoadingProducts(false);
      }
    };
    loadFallback();
    return () => {
      active = false;
    };
  }, [initialProducts.length]);

  const filteredProducts = products.filter((p) => {
    if (preOrderMode) return p.pre_order_available;
    return true;
  });

  const spotlightProduct =
    products.find((p) => p.badge?.toUpperCase() === 'BESTSELLER') || products[1] || products[0];
  const spotlightImage =
    spotlightProduct?.images?.[1] ||
    spotlightProduct?.images?.[0] ||
    '/images/products/joggers-black-2.jpg';

  const nextReview = () => {
    if (reviews.length === 0) return;
    setCurrentReviewIndex((prev) => (prev + 1) % reviews.length);
  };

  const prevReview = () => {
    if (reviews.length === 0) return;
    setCurrentReviewIndex((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  const handleRosterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rosterEmail.trim() || rosterLoading) return;
    setRosterLoading(true);
    setRosterError('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'newsletter', email: rosterEmail }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not subscribe.');
      setRosterSubscribed(true);
      setRosterEmail('');
    } catch (err) {
      setRosterError(err instanceof Error ? err.message : 'Could not subscribe.');
    } finally {
      setRosterLoading(false);
    }
  };

  return (
    <div className="relative w-full overflow-x-clip bg-vortx-black">
      {/* 1. ASYMMETRIC EDITORIAL SPLIT HERO */}
      <section className="relative w-full bg-vortx-black border-b border-vortx-white/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:min-h-[580px] lg:h-[calc(100svh-112px)] lg:max-h-[780px]">
          <div className="relative lg:col-span-6 lg:order-2 aspect-[4/5] sm:aspect-[4/4] lg:aspect-auto lg:h-full bg-vortx-gray-dark overflow-hidden lg:border-l border-vortx-white/10">
            <Image
              src="/images/site/hero.jpg"
              alt="VORTX hybrid athlete in Cut-Sleeve Tank and Relaxed Joggers"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-[center_14%]"
            />
            <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

            <Link
              href="/product/vortx-cut-sleeve-tank"
              className="group absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 flex items-center justify-between gap-3 px-4 py-3 bg-black/70 backdrop-blur-md border border-white/15 hover:border-white/40 transition"
            >
              <div className="min-w-0">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/65 block">
                  Featured Look · Drop 01
                </span>
                <span className="font-sans text-xs sm:text-sm font-semibold uppercase tracking-wide text-white truncate block">
                  VORTX Cut-Sleeve Tank &amp; Relaxed Joggers
                </span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-white flex-shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          <div className="lg:col-span-6 lg:order-1 flex flex-col justify-between px-5 sm:px-10 lg:px-12 xl:px-16 py-10 sm:py-14 lg:py-14 bg-vortx-black">
            <div className="flex items-center justify-between gap-4 border-b border-vortx-white/10 pb-4 mb-8 lg:mb-0">
              <div className="inline-flex items-center gap-2.5">
                <span className="w-2 h-2 bg-vortx-red" />
                <span className="font-mono text-2xs sm:text-xs font-semibold tracking-[0.22em] text-vortx-white uppercase">
                  For Warriors, Not Watchers.
                </span>
              </div>
              <span className="hidden sm:inline font-mono text-3xs tracking-[0.2em] text-vortx-gray uppercase">
                Drop 01
              </span>
            </div>

            <div className="space-y-5 sm:space-y-6 my-auto py-2 lg:py-6">
              <h1 className="font-display text-5xl sm:text-6xl xl:text-[5rem] font-black tracking-tight leading-[0.92] text-vortx-white uppercase">
                Train Hard.
                <br />
                Wear VORTX.
              </h1>

              <p className="font-sans text-sm sm:text-base lg:text-lg text-vortx-gray max-w-md leading-relaxed">
                Ultra-premium activewear engineered for the hybrid athlete. Built for heavy lifts, fast miles, and disciplined daily movement.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <ButtonLink href="/shop" variant="primary" size="lg">
                  <span>Shop Collection</span>
                  <ArrowRight className="w-4 h-4" />
                </ButtonLink>
                <ButtonLink href="/shop?filter=new" variant="outline" size="lg">
                  Explore New Drop
                </ButtonLink>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-vortx-white/10 pt-5 mt-8 lg:mt-0 font-mono">
              <div>
                <span className="text-3xs text-vortx-gray uppercase tracking-widest block">
                  Line
                </span>
                <span className="text-xs font-semibold text-vortx-white uppercase">
                  Hybrid Athlete
                </span>
              </div>
              <div>
                <span className="text-3xs text-vortx-gray uppercase tracking-widest block">
                  Sizes
                </span>
                <span className="text-xs font-semibold text-vortx-white uppercase">
                  S — 2XL
                </span>
              </div>
              <div>
                <span className="text-3xs text-vortx-gray uppercase tracking-widest block">
                  Dispatch
                </span>
                <span className="text-xs font-semibold text-vortx-white uppercase">
                  {BUSINESS.dispatchDays}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. OPERATIONAL TRUST STRIP */}
      <section className="bg-vortx-dark border-b border-vortx-white/10">
        <div className="vortx-container">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-vortx-white/10">
            {TRUST_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="px-3.5 py-5 sm:px-6 sm:py-6 flex items-start gap-3"
                >
                  <Icon className="w-4 h-4 text-vortx-white flex-shrink-0 mt-0.5" />
                  <div className="space-y-0.5 min-w-0">
                    <p className="font-sans text-[11px] sm:text-xs font-semibold text-vortx-white uppercase tracking-wide leading-snug">
                      {item.title}
                    </p>
                    <p className="font-mono text-3xs text-vortx-gray leading-snug">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. NEW DROP — SSR HYDRATED 4-PRODUCT LINEUP */}
      <section className="py-14 sm:py-22 lg:py-26 border-b border-vortx-white/10">
        <div className="vortx-container space-y-8 sm:space-y-12">
          <FadeIn>
            <SectionHeader
              eyebrow={preOrderMode ? 'Reserve Early' : 'Drop 01 · Performance Essentials'}
              title={preOrderMode ? 'Pre-Order Collection' : 'New Drop'}
              subtitle={
                preOrderMode
                  ? 'Limited-run technical silhouettes available for early reservation.'
                  : 'Core training apparel engineered for heavy lifts and high-output sessions.'
              }
              action={{ label: 'Shop All Gear', href: '/shop' }}
            />
          </FadeIn>

          {isLoadingProducts ? (
            <ProductGridSkeleton count={4} columns={4} />
          ) : filteredProducts.length === 0 ? (
            <EmptyState
              title="No Items Available"
              description="Explore the full VORTX collection for all current releases."
              action={{ label: 'Browse All', href: '/shop' }}
            />
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {filteredProducts.slice(0, 4).map((prod, idx) => (
                <ProductCard key={prod.id} product={prod} priority={idx < 2} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. SHOP BY CATEGORY */}
      <section className="py-14 sm:py-22 lg:py-26 border-b border-vortx-white/10 bg-vortx-dark/30">
        <div className="vortx-container space-y-8 sm:space-y-12">
          <FadeIn>
            <SectionHeader
              eyebrow="By Silhouette"
              title="Shop By Category"
              action={{ label: 'Explore Catalog', href: '/shop' }}
            />
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.value}
                href={`/shop?category=${cat.value}`}
                className="group relative aspect-[4/5] overflow-hidden border border-vortx-white/10 bg-vortx-gray-dark block"
              >
                <Image
                  src={cat.image}
                  alt={cat.label}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

                <div className="absolute top-4 left-4">
                  <span className="font-mono text-2xs tracking-[0.2em] text-white/80 bg-black/55 backdrop-blur-xs px-2.5 py-1 border border-white/15">
                    {cat.index}
                  </span>
                </div>

                <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 flex items-end justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white uppercase">
                      {cat.label}
                    </h3>
                    <p className="text-xs text-white/75 font-sans">{cat.caption}</p>
                  </div>
                  <span className="w-10 h-10 border border-white/30 bg-black/45 backdrop-blur-xs text-white flex items-center justify-center group-hover:bg-white group-hover:text-black transition-colors flex-shrink-0">
                    <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4B. IN MOTION — HYBRID CAMPAIGN REELS */}
      <section className="py-14 sm:py-22 lg:py-26 border-b border-vortx-white/10 bg-vortx-black">
        <div className="vortx-container space-y-8 sm:space-y-12">
          <SectionHeader
            eyebrow="Campaign Film · In Motion"
            title="Tested In Real Sessions"
            subtitle="Watch VORTX gear move under heavy barbell work and high-output hybrid conditioning."
            action={{ label: 'Shop 2-in-1 Shorts', href: '/product/vortx-2-in-1-shorts' }}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {CAMPAIGN_REELS.map((reel) => (
              <Link
                key={reel.index}
                href={reel.href}
                className="group relative aspect-[9/14] sm:aspect-[3/4] overflow-hidden border border-vortx-white/12 bg-vortx-gray-dark block"
              >
                <AmbientVideo
                  src={reel.video}
                  poster={reel.poster}
                  ariaLabel={reel.title}
                  className="object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-transparent pointer-events-none" />

                <div className="absolute top-3.5 left-3.5 z-10 pointer-events-none">
                  <span className="font-mono text-3xs tracking-[0.2em] text-white/90 bg-black/60 backdrop-blur-xs px-2.5 py-1 border border-white/15 uppercase">
                    Reel {reel.index}
                  </span>
                </div>

                <div className="absolute bottom-0 inset-x-0 p-5 flex items-end justify-between gap-3 z-10">
                  <div className="space-y-1 min-w-0">
                    <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white uppercase">
                      {reel.title}
                    </h3>
                    <p className="text-xs text-white/75 font-sans line-clamp-2">
                      {reel.subtitle}
                    </p>
                  </div>
                  <span className="w-9 h-9 border border-white/30 bg-black/50 backdrop-blur-xs text-white flex items-center justify-center group-hover:bg-white group-hover:text-black transition-colors flex-shrink-0">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. BESTSELLER FEATURED SPOTLIGHT */}
      {spotlightProduct && (
        <section className="py-14 sm:py-22 lg:py-26 border-b border-vortx-white/10">
          <div className="vortx-container">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
              <div className="lg:col-span-6 space-y-6 order-2 lg:order-1">
                <div className="flex items-center gap-3">
                  <Badge tone="signal">{spotlightProduct.badge || 'Featured'}</Badge>
                  <span className="font-mono text-2xs uppercase tracking-[0.2em] text-vortx-gray">
                    Athlete Favourite
                  </span>
                </div>

                <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-vortx-white uppercase leading-[0.98]">
                  {spotlightProduct.name}
                </h2>

                <p className="text-sm sm:text-base text-vortx-gray leading-relaxed max-w-xl">
                  Built to move from heavy training sessions straight into recovery. Clean VORTX branding, purposeful drape, and zero distractions.
                </p>

                <div className="flex flex-wrap items-center gap-6 py-3 border-y border-vortx-white/10">
                  <div className="space-y-0.5">
                    <span className="font-mono text-3xs uppercase tracking-[0.18em] text-vortx-gray block">
                      Price
                    </span>
                    <div className="flex items-baseline gap-2.5 font-mono">
                      <span className="text-xl font-bold text-vortx-white">
                        {formatPrice(spotlightProduct.price)}
                      </span>
                      {spotlightProduct.mrp && spotlightProduct.mrp > spotlightProduct.price && (
                        <span className="text-xs text-vortx-gray line-through">
                          {formatPrice(spotlightProduct.mrp)}
                        </span>
                      )}
                    </div>
                  </div>

                  {spotlightProduct.variants && spotlightProduct.variants.length > 0 && (
                    <div className="pl-6 border-l border-vortx-white/10 space-y-1.5">
                      <span className="font-mono text-3xs uppercase tracking-[0.18em] text-vortx-gray block">
                        Colourways
                      </span>
                      <div className="flex items-center gap-3">
                        {Array.from(
                          new Set(spotlightProduct.variants.map((v) => v.color))
                        ).map((color) => (
                          <span
                            key={color}
                            className="inline-flex items-center gap-1.5 font-mono text-2xs text-vortx-white"
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-vortx-white/30"
                              style={{ backgroundColor: getColorHex(color) }}
                            />
                            {color}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <ButtonLink
                    href={`/product/${spotlightProduct.slug}`}
                    variant="primary"
                    size="lg"
                  >
                    <span>Shop {spotlightProduct.name}</span>
                    <ArrowRight className="w-4 h-4" />
                  </ButtonLink>
                  <ButtonLink href="/shop?filter=best" variant="outline" size="lg">
                    View Best Sellers
                  </ButtonLink>
                </div>
              </div>

              <div className="lg:col-span-6 order-1 lg:order-2">
                <Link
                  href={`/product/${spotlightProduct.slug}`}
                  className="group relative block aspect-[4/5] sm:aspect-[5/5] bg-vortx-gray-dark border border-vortx-white/10 overflow-hidden"
                >
                  <Image
                    src={spotlightImage}
                    alt={spotlightProduct.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 6. BRAND PHILOSOPHY & CAMPAIGN EDITORIAL */}
      <section className="py-14 sm:py-22 lg:py-26 border-b border-vortx-white/10 bg-vortx-dark/45">
        <div className="vortx-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">
            <div className="lg:col-span-6">
              <div className="relative aspect-[4/5] bg-vortx-gray-dark border border-vortx-white/10 overflow-hidden">
                <AmbientVideo
                  src="/videos/vortx-philosophy-reel.mp4"
                  poster="/videos/vortx-philosophy-reel.jpg"
                  ariaLabel="VORTX athlete training philosophy campaign clip"
                  clickToToggle
                  className="object-center"
                />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between px-4 py-2.5 bg-black/70 backdrop-blur-xs border border-white/15 z-10 pointer-events-none">
                  <span className="font-mono text-3xs uppercase tracking-[0.2em] text-white/85">
                    VORTX Campaign · Hybrid Training
                  </span>
                  <span className="w-2 h-2 bg-vortx-red" />
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6 sm:space-y-7">
              <div className="space-y-3">
                <p className="font-mono text-2xs font-semibold tracking-[0.22em] text-vortx-red uppercase">
                  Performance Philosophy
                </p>
                <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-vortx-white uppercase leading-[0.98]">
                  Built For Warriors,
                  <br />
                  Not Watchers.
                </h2>
              </div>

              <p className="text-sm sm:text-base text-vortx-gray leading-relaxed max-w-xl">
                VORTX exists for the athletes who run at dawn and lift at dusk. Every silhouette is shaped around real movement — stripping away decorative noise so you can focus entirely on the work.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                {[
                  {
                    num: '01',
                    title: 'Strength',
                    desc: 'Structured fits that hold their form under heavy load.',
                  },
                  {
                    num: '02',
                    title: 'Endurance',
                    desc: 'Breathable comfort designed for high-output conditioning.',
                  },
                  {
                    num: '03',
                    title: 'Discipline',
                    desc: 'Minimalist aesthetics built for training and beyond.',
                  },
                ].map((pillar) => (
                  <div
                    key={pillar.num}
                    className="border-t border-vortx-white/15 pt-4 space-y-1.5"
                  >
                    <span className="font-mono text-3xs text-vortx-gray">{pillar.num}</span>
                    <h3 className="font-display text-sm font-bold tracking-wider text-vortx-white uppercase">
                      {pillar.title}
                    </h3>
                    <p className="text-xs text-vortx-gray leading-relaxed">{pillar.desc}</p>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <ButtonLink href="/about" variant="outline" size="md">
                  <span>Read Our Story</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. ATHLETE INSIGHTS (VERIFIED REVIEWS) */}
      {reviews.length > 0 && (
        <section className="py-14 sm:py-22 border-b border-vortx-white/10">
          <div className="vortx-container max-w-4xl">
            <SectionHeader
              eyebrow="Verified Feedback"
              title="Athlete Insights"
              align="center"
              className="mb-10"
            />

            <div className="relative border border-vortx-white/12 bg-vortx-dark/60 p-7 sm:p-14 min-h-[240px] flex flex-col justify-between items-center text-center">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={currentReviewIndex}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: VORTX_EASE }}
                  className="space-y-5 flex flex-col items-center"
                >
                  <div className="flex items-center gap-1 text-vortx-white">
                    {Array.from({ length: reviews[currentReviewIndex].rating || 5 }).map(
                      (_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-current" />
                      )
                    )}
                  </div>

                  <blockquote className="font-sans text-base sm:text-xl text-vortx-white/95 leading-relaxed max-w-2xl">
                    &ldquo;{reviews[currentReviewIndex].comment}&rdquo;
                  </blockquote>

                  <div className="flex items-center gap-3 pt-1">
                    <div className="w-8 h-8 bg-vortx-white text-vortx-black font-display text-xs font-extrabold flex items-center justify-center">
                      {reviews[currentReviewIndex].user_name?.[0]?.toUpperCase() || 'A'}
                    </div>
                    <div className="text-left">
                      <p className="font-display text-xs font-bold tracking-widest text-vortx-white uppercase">
                        {reviews[currentReviewIndex].user_name || 'Verified Athlete'}
                      </p>
                      <p className="font-mono text-3xs text-vortx-gray uppercase">
                        Verified VORTX Athlete
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {reviews.length > 1 && (
                <div className="flex items-center gap-3 mt-7">
                  <button
                    type="button"
                    onClick={prevReview}
                    aria-label="Previous athlete review"
                    className="w-10 h-10 border border-vortx-white/20 hover:border-vortx-white hover:bg-vortx-white hover:text-vortx-black text-vortx-white flex items-center justify-center transition"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-mono text-2xs text-vortx-gray px-2">
                    {String(currentReviewIndex + 1).padStart(2, '0')} /{' '}
                    {String(reviews.length).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={nextReview}
                    aria-label="Next athlete review"
                    className="w-10 h-10 border border-vortx-white/20 hover:border-vortx-white hover:bg-vortx-white hover:text-vortx-black text-vortx-white flex items-center justify-center transition"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 8. EDITORIAL NEWSLETTER ROSTER CALLOUT */}
      <section className="py-14 sm:py-20 bg-vortx-dark/40">
        <div className="vortx-container">
          <div className="border border-vortx-white/12 bg-vortx-black p-6 sm:p-12 lg:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-7">
            <div className="space-y-2.5 max-w-xl">
              <p className="font-mono text-2xs uppercase tracking-[0.22em] text-vortx-red font-semibold">
                Drop Access · 10% Off First Order
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-black tracking-tight text-vortx-white uppercase">
                First In Line For Every Drop.
              </h2>
              <p className="text-sm text-vortx-gray">
                Join the VORTX roster for early release alerts, restocks, and code WELCOME10.
              </p>
            </div>

            <div className="w-full lg:w-auto lg:min-w-[380px]">
              {rosterSubscribed ? (
                <div className="border border-vortx-success/35 bg-vortx-success/10 px-5 py-4 flex items-center gap-3 text-xs font-mono text-vortx-white">
                  <Check className="w-4 h-4 text-vortx-success flex-shrink-0" />
                  <span>WELCOME TO VORTX. CHECK YOUR EMAIL FOR CODE WELCOME10.</span>
                </div>
              ) : (
                <form onSubmit={handleRosterSubmit} className="space-y-2">
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="email"
                      value={rosterEmail}
                      onChange={(e) => setRosterEmail(e.target.value)}
                      placeholder="Enter your email"
                      aria-label="Email address"
                      required
                      className="flex-1 h-12 px-4 bg-vortx-dark border border-vortx-white/20 text-sm text-vortx-white focus:outline-none focus:border-vortx-white placeholder:text-vortx-gray/60"
                    />
                    <button
                      type="submit"
                      disabled={rosterLoading}
                      className="h-12 px-7 bg-vortx-white text-vortx-black font-sans text-xs font-bold tracking-[0.16em] uppercase hover:bg-vortx-white/90 transition disabled:opacity-50"
                    >
                      {rosterLoading ? 'Joining…' : 'Join Now'}
                    </button>
                  </div>
                  {rosterError && <p className="text-xs text-vortx-red">{rosterError}</p>}
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
