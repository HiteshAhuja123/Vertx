'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Truck,
  RotateCcw,
  ShieldCheck,
  Package,
} from 'lucide-react';
import { fetchSupabaseProducts } from '@/lib/supabase';
import { BUSINESS } from '@/lib/business';
import { ProductGridSkeleton } from '@/components/ProductSkeleton';
import { ProductCard, type ProductCardProduct } from '@/components/commerce/ProductCard';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ButtonLink } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { AmbientVideo } from '@/components/ui/AmbientVideo';

export interface ReviewItem {
  id: string;
  user_name?: string;
  rating: number;
  comment: string;
  created_at?: string;
}

const HERO_SLIDES = [
  {
    eyebrow: 'DROP 01 · HYBRID PERFORMANCE',
    headlineTop: 'TRAIN HARD.',
    headlineBottom: 'WEAR VORTX.',
    copy: 'Ultra-premium activewear engineered for the hybrid athlete. Built for heavy lifts, fast miles, and disciplined movement.',
    image: '/images/site/hero.jpg',
    imagePosition: 'object-[center_22%] lg:object-[center_28%]',
    primaryCta: { label: 'Shop Collection', href: '/shop' },
    secondaryCta: { label: 'New Drop', href: '/shop?filter=new' },
  },
  {
    eyebrow: 'FOR WARRIORS, NOT WATCHERS.',
    headlineTop: 'THE NEW',
    headlineBottom: 'STANDARD.',
    copy: 'Heavyweight dropped-shoulder cuts, structured tanks, and technical bottoms built to perform on the floor and beyond.',
    image: '/images/products/oversized-tee-crimson-1.jpg',
    imagePosition: 'object-[center_18%] lg:object-[center_22%]',
    primaryCta: { label: 'Explore Drop 01', href: '/shop?filter=new' },
    secondaryCta: { label: 'Discover VORTX', href: '/about' },
  },
];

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
    subtitle: '2-in-1 training shorts with compression liner',
    video: '/videos/vortx-shorts-squat.mp4',
    poster: '/videos/vortx-shorts-squat.jpg',
    href: '/product/vortx-2-in-1-shorts',
  },
  {
    index: '03',
    title: 'Zero Distraction',
    subtitle: 'Four-way stretch mobility through every rep',
    video: '/videos/vortx-shorts-action.mp4',
    poster: '/videos/vortx-shorts-action.jpg',
    href: '/shop?category=bottoms',
  },
];

interface HomeClientProps {
  initialProducts: ProductCardProduct[];
  initialReviews?: ReviewItem[];
}

export default function HomeClient({ initialProducts }: HomeClientProps) {
  const [products, setProducts] = useState<ProductCardProduct[]>(initialProducts);
  const [loading, setLoading] = useState(initialProducts.length === 0);
  const [slideIdx, setSlideIdx] = useState(0);
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, duration: 28 });

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSlideIdx(emblaApi.selectedScrollSnap());
    onSelect();
    emblaApi.on('select', onSelect);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      return () => {
        emblaApi.off('select', onSelect);
      };
    }

    const autoTimer = window.setInterval(() => {
      emblaApi.scrollNext();
    }, 6500);

    const stopAuto = () => window.clearInterval(autoTimer);
    emblaApi.on('pointerDown', stopAuto);

    return () => {
      window.clearInterval(autoTimer);
      emblaApi.off('select', onSelect);
      emblaApi.off('pointerDown', stopAuto);
    };
  }, [emblaApi]);

  const prevSlide = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
    else setSlideIdx((p) => (p - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, [emblaApi]);

  const nextSlide = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
    else setSlideIdx((p) => (p + 1) % HERO_SLIDES.length);
  }, [emblaApi]);

  const goToSlide = useCallback(
    (idx: number) => {
      if (emblaApi) emblaApi.scrollTo(idx);
      else setSlideIdx(idx);
    },
    [emblaApi]
  );

  useEffect(() => {
    if (initialProducts.length > 0) return;

    let active = true;
    const loadHomeData = async () => {
      try {
        const prods = await fetchSupabaseProducts();
        if (active && Array.isArray(prods)) {
          setProducts(prods);
        }
      } catch {
        // Fallback handled by empty state
      } finally {
        if (active) setLoading(false);
      }
    };
    loadHomeData();
    return () => {
      active = false;
    };
  }, [initialProducts.length]);

  const newDropProducts = products.slice(0, 4);

  return (
    <div className="bg-vortx-black text-vortx-white">
      {/* SECTION 1 — SUPPX-INSPIRED FULL-BLEED EMBLA TOUCH-SWIPE HERO CAROUSEL */}
      <section className="relative w-full bg-[#09090b] overflow-hidden">
        <div ref={emblaRef} className="overflow-hidden cursor-grab active:cursor-grabbing">
          <div className="flex">
            {HERO_SLIDES.map((slide, idx) => (
              <div
                key={slide.headlineTop}
                className="relative flex-[0_0_100%] min-w-0 min-h-[76vh] lg:min-h-[84vh] flex items-end lg:items-center"
              >
                <Image
                  src={slide.image}
                  alt={`${slide.headlineTop} ${slide.headlineBottom}`}
                  fill
                  priority={idx === 0}
                  sizes="100vw"
                  className={`object-cover ${slide.imagePosition} select-none`}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#09090b]/90 via-[#09090b]/45 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09090b]/85 via-transparent to-[#09090b]/20" />

                <div className="vortx-container relative z-10 pt-24 pb-16 sm:py-24 lg:py-28">
                  <div className="max-w-2xl space-y-6 sm:space-y-7">
                    <div className="inline-flex items-center gap-2.5">
                      <span className="w-2 h-2 bg-vortx-red" />
                      <span className="font-mono text-2xs sm:text-xs font-semibold uppercase tracking-[0.24em] text-white/85">
                        {slide.eyebrow}
                      </span>
                    </div>

                    <h1 className="font-display text-[2.75rem] sm:text-6xl lg:text-[5.25rem] font-black uppercase tracking-tight leading-[0.95] text-white">
                      {slide.headlineTop}
                      <br />
                      {slide.headlineBottom}
                    </h1>

                    <p className="text-sm sm:text-base lg:text-lg text-white/82 max-w-lg leading-relaxed">
                      {slide.copy}
                    </p>

                    <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-3 pt-2">
                      <Link
                        href={slide.primaryCta.href}
                        className="inline-flex items-center justify-center gap-2 h-12 sm:h-13 px-4 sm:px-7 rounded-md bg-white text-[#09090b] hover:bg-white/90 font-sans text-2xs sm:text-[13px] font-bold uppercase tracking-[0.14em] transition whitespace-nowrap"
                      >
                        <span>{slide.primaryCta.label}</span>
                        <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
                      </Link>
                      <Link
                        href={slide.secondaryCta.href}
                        className="inline-flex items-center justify-center h-12 sm:h-13 px-4 sm:px-7 rounded-md border border-white/35 bg-white/10 hover:bg-white hover:text-[#09090b] text-white backdrop-blur-xs font-sans text-2xs sm:text-[13px] font-bold uppercase tracking-[0.14em] transition whitespace-nowrap"
                      >
                        {slide.secondaryCta.label}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Hero Carousel Controls */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous campaign slide"
          className="hidden sm:flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/45 hover:bg-white hover:text-black border border-white/20 text-white items-center justify-center backdrop-blur-xs transition"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next campaign slide"
          className="hidden sm:flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/45 hover:bg-white hover:text-black border border-white/20 text-white items-center justify-center backdrop-blur-xs transition"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Animated Bottom Dash Indicators */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {HERO_SLIDES.map((s, idx) => (
            <button
              key={s.headlineTop}
              type="button"
              onClick={() => goToSlide(idx)}
              aria-label={`Show slide ${idx + 1}`}
              className="py-2 px-0.5"
            >
              <motion.span
                layout
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className={`block h-1 rounded-full ${
                  slideIdx === idx ? 'w-9 bg-white' : 'w-4 bg-white/35 hover:bg-white/60'
                }`}
              />
            </button>
          ))}
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="border-b border-vortx-gray-light bg-vortx-dark">
        <div className="vortx-container py-7 sm:py-6 grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-5 sm:gap-6">
          {[
            { icon: Package, label: `${BUSINESS.dispatchDays} Dispatch` },
            {
              icon: Truck,
              label: `Free Shipping Above ₹${BUSINESS.freeShippingAbove.toLocaleString('en-IN')}`,
            },
            { icon: RotateCcw, label: `${BUSINESS.returnWindowDays}-Day Easy Returns` },
            { icon: ShieldCheck, label: 'Razorpay & COD Checkout' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center justify-center lg:justify-start gap-2.5 text-vortx-gray"
              >
                <Icon className="w-4 h-4 text-vortx-white flex-shrink-0" />
                <span className="font-mono text-3xs sm:text-2xs uppercase tracking-[0.12em] text-vortx-white">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 2 — NEW DROP (FUAARK-INSPIRED 4-COLUMN GRID WITH INSTANT SIZE QUICK ADD) */}
      <section className="py-20 sm:py-24 lg:py-28">
        <div className="vortx-container space-y-10 sm:space-y-12">
          <SectionHeader
            eyebrow="DROP 01 · LATEST ARRIVALS"
            title="New Drop"
            subtitle="Hover any piece to select your size and add directly to your bag."
            action={{ label: 'Shop All', href: '/shop?filter=new' }}
          />

          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : newDropProducts.length === 0 ? (
            <EmptyState
              title="Collection Updating"
              description="Our latest drop is being prepared. Browse the full catalog or check back shortly."
              action={{ label: 'Browse Shop', href: '/shop' }}
            />
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-7 sm:gap-y-12">
              {newDropProducts.map((product, idx) => (
                <ProductCard key={product.id} product={product} priority={idx < 2} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 3 — SUPPX-INSPIRED ASYMMETRIC BENTO CATEGORY GRID */}
      <section className="py-20 sm:py-24 lg:py-28 border-t border-vortx-gray-light bg-vortx-dark/40">
        <div className="vortx-container space-y-10 sm:space-y-12">
          <SectionHeader
            eyebrow="SILHOUETTES"
            title="Shop By Category"
            action={{ label: 'View All', href: '/shop' }}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 sm:gap-6">
            {/* Tall Left: Oversized Tees */}
            <Link
              href="/shop?category=tops"
              className="group relative lg:col-span-4 min-h-[380px] sm:min-h-[460px] lg:min-h-[560px] rounded-xl overflow-hidden bg-vortx-gray-dark border border-vortx-gray-light block"
            >
              <Image
                src="/images/products/oversized-tee-black-1.jpg"
                alt="VORTX Oversized Tees"
                fill
                sizes="(max-width: 1024px) 100vw, 33vw"
                className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-2">
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
                    Tops &amp; Tees
                  </h3>
                  <p className="font-mono text-2xs uppercase tracking-[0.16em] text-white/75 mt-1">
                    Shop Now →
                  </p>
                </div>
              </div>
            </Link>

            {/* Stacked Center Column: Cut Sleeves + 2-in-1 Shorts */}
            <div className="lg:col-span-4 grid grid-cols-1 gap-4 sm:gap-5">
              <Link
                href="/shop?category=cut-sleeves"
                className="group relative min-h-[260px] lg:min-h-[270px] rounded-xl overflow-hidden bg-vortx-gray-dark border border-vortx-gray-light block"
              >
                <Image
                  src="/images/products/cut-sleeves-black-1.jpg"
                  alt="VORTX Cut-Sleeve Tanks"
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover object-[center_20%] transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5">
                  <h3 className="font-display text-xl sm:text-2xl font-black uppercase tracking-tight text-white">
                    Cut Sleeves
                  </h3>
                  <p className="font-mono text-2xs uppercase tracking-[0.16em] text-white/75 mt-1">
                    Shop Now →
                  </p>
                </div>
              </Link>

              <Link
                href="/product/vortx-2-in-1-shorts"
                className="group relative min-h-[260px] lg:min-h-[270px] rounded-xl overflow-hidden bg-vortx-gray-dark border border-vortx-gray-light block"
              >
                <Image
                  src="/videos/vortx-shorts-action.jpg"
                  alt="VORTX 2-in-1 Shorts"
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover object-center contrast-[1.22] saturate-[1.3] brightness-[0.9] transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5">
                  <h3 className="font-display text-xl sm:text-2xl font-black uppercase tracking-tight text-white">
                    2-in-1 Shorts
                  </h3>
                  <p className="font-mono text-2xs uppercase tracking-[0.16em] text-white/75 mt-1">
                    Shop Now →
                  </p>
                </div>
              </Link>
            </div>

            {/* Tall Right: Relaxed Joggers & Bottoms */}
            <Link
              href="/shop?category=bottoms"
              className="group relative md:col-span-2 lg:col-span-4 min-h-[380px] sm:min-h-[460px] lg:min-h-[560px] rounded-xl overflow-hidden bg-vortx-gray-dark border border-vortx-gray-light block"
            >
              <Image
                src="/images/products/joggers-sand-1.jpg"
                alt="VORTX Bottoms and Joggers"
                fill
                sizes="(max-width: 1024px) 100vw, 33vw"
                className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5">
                <h3 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
                  Bottoms &amp; Joggers
                </h3>
                <p className="font-mono text-2xs uppercase tracking-[0.16em] text-white/75 mt-1">
                  Shop Now →
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 4 — IN MOTION CAMPAIGN REELS */}
      <section className="py-20 sm:py-24 lg:py-28 border-t border-vortx-gray-light">
        <div className="vortx-container space-y-10 sm:space-y-12">
          <SectionHeader
            eyebrow="CAMPAIGN FILM · DROP 01"
            title="Engineered In Motion"
            subtitle="Real athletes. Real lifts. See how VORTX gear holds its cut under full load."
            action={{ label: 'Explore Catalog', href: '/shop' }}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-7">
            {CAMPAIGN_REELS.map((reel) => (
              <div
                key={reel.index}
                className="group relative aspect-[9/14] max-h-[540px] w-full rounded-xl overflow-hidden border border-vortx-gray-light bg-vortx-gray-dark"
              >
                <AmbientVideo
                  src={reel.video}
                  poster={reel.poster}
                  ariaLabel={`${reel.title} — ${reel.subtitle}`}
                  clickToToggle
                  className="object-center"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 z-10 flex items-end justify-between gap-3">
                  <div>
                    <span className="font-mono text-3xs tracking-[0.2em] text-vortx-red font-bold uppercase block mb-1">
                      REEL {reel.index}
                    </span>
                    <h3 className="font-display text-xl font-black uppercase text-white tracking-tight">
                      {reel.title}
                    </h3>
                    <p className="text-xs text-white/75 mt-0.5">{reel.subtitle}</p>
                  </div>
                  <Link
                    href={reel.href}
                    aria-label={`Shop ${reel.title}`}
                    className="w-9 h-9 rounded-md bg-white text-[#09090b] flex items-center justify-center flex-shrink-0 hover:bg-white/90 transition"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5 — BRAND STORY / PERFORMANCE PHILOSOPHY */}
      <section className="py-20 sm:py-24 lg:py-28 border-t border-vortx-gray-light bg-vortx-dark/40">
        <div className="vortx-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            <div className="lg:col-span-6">
              <div className="relative aspect-[4/5] max-h-[600px] w-full rounded-xl overflow-hidden border border-vortx-gray-light bg-vortx-gray-dark">
                <AmbientVideo
                  src="/videos/vortx-philosophy-reel.mp4"
                  poster="/videos/vortx-philosophy-reel.jpg"
                  ariaLabel="VORTX performance philosophy film"
                  clickToToggle
                  className="object-center"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2.5">
                <span className="w-2 h-2 bg-vortx-red" />
                <span className="font-mono text-2xs uppercase tracking-[0.22em] text-vortx-gray">
                  Brand Manifesto
                </span>
              </div>

              <h2 className="font-display text-3xl sm:text-5xl font-black uppercase tracking-tight leading-[0.98] text-vortx-white">
                For Warriors,
                <br />
                Not Watchers.
              </h2>

              <p className="text-sm sm:text-base text-vortx-gray leading-relaxed max-w-xl">
                VORTX is built for hybrid athletes who refuse to separate strength from endurance —
                pairing structured silhouettes with reliable, zero-distraction construction.
              </p>

              <div className="divide-y divide-vortx-gray-light border-y border-vortx-gray-light">
                {[
                  {
                    num: '01',
                    title: 'Hybrid Utility',
                    desc: 'Built for barbell work, conditioning intervals, and everyday movement.',
                  },
                  {
                    num: '02',
                    title: 'Precision Silhouettes',
                    desc: 'Structured cuts across S–2XL evaluated on real range of motion.',
                  },
                  {
                    num: '03',
                    title: 'Built To Last',
                    desc: 'No disposable gym-merch graphics — disciplined design that commands the floor.',
                  },
                ].map((pillar) => (
                  <div key={pillar.num} className="py-4 flex items-start gap-4">
                    <span className="font-mono text-xs font-bold text-vortx-red pt-0.5">
                      {pillar.num}
                    </span>
                    <div>
                      <h3 className="font-display text-sm sm:text-base font-extrabold uppercase tracking-wide text-vortx-white">
                        {pillar.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-vortx-gray mt-0.5">{pillar.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <ButtonLink href="/about" variant="outline" size="lg">
                  <span>Discover VORTX</span>
                  <ArrowRight className="w-4 h-4" />
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6 — FINAL SHOPPING CTA */}
      <section className="py-20 sm:py-24 lg:py-28 border-t border-vortx-gray-light">
        <div className="vortx-container">
          <div className="rounded-xl border border-vortx-gray-light bg-vortx-dark px-7 py-16 sm:px-14 sm:py-20 text-center flex flex-col items-center space-y-6">
            <span className="font-mono text-2xs uppercase tracking-[0.24em] text-vortx-red font-semibold">
              TRAIN HARD. WEAR VORTX.
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-black uppercase tracking-tight text-vortx-white max-w-xl leading-[0.98]">
              Upgrade Your Training Kit.
            </h2>
            <p className="text-sm sm:text-base text-vortx-gray max-w-md">
              Use code <span className="font-mono font-semibold text-vortx-white">WELCOME10</span>{' '}
              for 10% off your first order. Free shipping above ₹
              {BUSINESS.freeShippingAbove.toLocaleString('en-IN')}.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <ButtonLink href="/shop" variant="primary" size="lg">
                <span>Shop All Gear</span>
                <ArrowRight className="w-4 h-4" />
              </ButtonLink>
              <ButtonLink href="/about#size-guide" variant="outline" size="lg">
                <span>Size Guide</span>
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
