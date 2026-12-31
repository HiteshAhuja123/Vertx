'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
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

const CATEGORIES = [
  {
    label: 'Tops',
    caption: 'Oversized heavyweight tees & compression',
    href: '/shop?category=tops',
    image: '/images/products/oversized-tee-black-1.jpg',
  },
  {
    label: 'Bottoms',
    caption: 'Relaxed joggers & 2-in-1 training shorts',
    href: '/shop?category=bottoms',
    image: '/images/products/joggers-sand-1.jpg',
  },
  {
    label: 'Cut Sleeves',
    caption: 'Structured tanks for unrestricted lifts',
    href: '/shop?category=cut-sleeves',
    image: '/images/products/cut-sleeves-black-1.jpg',
  },
];

const PERFORMANCE_DETAILS = [
  {
    title: 'Engineered Fits',
    description:
      'Tailored silhouettes across S–2XL designed for heavy strength sessions, running, and everyday movement.',
  },
  {
    title: 'Fast Dispatch',
    description: `Every in-stock order ships within ${BUSINESS.dispatchDays} with end-to-end courier tracking.`,
  },
  {
    title: 'Complimentary Shipping',
    description: `Free express delivery across India on all orders above ₹${BUSINESS.freeShippingAbove.toLocaleString('en-IN')}.`,
  },
  {
    title: 'Hassle-Free Returns',
    description: `${BUSINESS.returnWindowDays}-day return and exchange window on unused gear with original tags intact.`,
  },
];

interface HomeClientProps {
  initialProducts: ProductCardProduct[];
  initialReviews?: ReviewItem[];
}

export default function HomeClient({ initialProducts }: HomeClientProps) {
  const [products, setProducts] = useState<ProductCardProduct[]>(initialProducts);
  const [loading, setLoading] = useState(initialProducts.length === 0);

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
        // Empty state handles fallback cleanly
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
    <div className="bg-canvas text-ink">
      {/* SECTION 1 — HERO */}
      <section className="pt-4 sm:pt-6 pb-10 sm:pb-14">
        <div className="vortx-container">
          <div className="relative w-full min-h-[540px] sm:min-h-[600px] lg:min-h-[660px] rounded-xl overflow-hidden bg-muted flex items-end">
            <Image
              src="/images/site/hero.jpg"
              alt="VORTX athlete training in Drop 01 activewear"
              fill
              priority
              sizes="(max-width: 1320px) 100vw, 1320px"
              className="object-cover object-[center_20%] lg:object-[center_32%]"
            />
            {/* Restrained scrim strictly behind bottom-left typography */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#161615]/82 via-[#161615]/25 to-transparent" />

            <div className="relative z-10 w-full p-6 sm:p-10 lg:p-14 max-w-2xl space-y-4 sm:space-y-5">
              <div className="space-y-3">
                <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-[-0.025em] leading-[1.06] text-white">
                  Train hard.
                  <br />
                  Wear VORTX.
                </h1>
                <p className="text-sm sm:text-base text-white/85 max-w-md leading-relaxed">
                  Ultra-premium activewear engineered for the hybrid athlete.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/shop"
                  className="inline-flex items-center justify-center gap-2 h-11 sm:h-12 px-6 rounded-lg bg-white text-[#202020] hover:bg-white/92 text-sm font-medium transition-colors"
                >
                  <span>Shop Collection</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/about"
                  className="inline-flex items-center justify-center h-11 sm:h-12 px-6 rounded-lg bg-white/12 hover:bg-white/20 text-white border border-white/30 backdrop-blur-[2px] text-sm font-medium transition-colors"
                >
                  Discover VORTX
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 — NEW DROP */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="vortx-container space-y-8 sm:space-y-10">
          <SectionHeader
            eyebrow="New Drop"
            title="Latest Arrivals"
            subtitle="Essential training silhouettes built for heavy sessions and clean daily wear."
            action={{ label: 'Shop all', href: '/shop?filter=new' }}
          />

          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : newDropProducts.length === 0 ? (
            <EmptyState
              title="Collection updating"
              description="Our latest drop is being prepared. Browse the full catalog or check back shortly."
              action={{ label: 'Browse Shop', href: '/shop' }}
            />
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
              {newDropProducts.map((product, idx) => (
                <ProductCard key={product.id} product={product} priority={idx < 2} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 3 — SHOP BY CATEGORY */}
      <section className="py-12 sm:py-16 lg:py-20 border-t border-hairline">
        <div className="vortx-container space-y-8 sm:space-y-10">
          <SectionHeader
            eyebrow="Categories"
            title="Shop by Silhouette"
            action={{ label: 'Explore catalog', href: '/shop' }}
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {CATEGORIES.map((category) => (
              <Link key={category.label} href={category.href} className="group block space-y-3">
                <div className="relative aspect-[4/5] rounded-md overflow-hidden bg-muted">
                  <Image
                    src={category.image}
                    alt={category.label}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <div>
                    <h3 className="text-base font-medium text-ink group-hover:underline underline-offset-4 decoration-ink/30">
                      {category.label}
                    </h3>
                    <p className="text-sm text-ink-secondary">{category.caption}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-ink-secondary group-hover:text-ink group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4 — BRAND STORY */}
      <section className="py-14 sm:py-20 lg:py-24 bg-surface border-y border-hairline">
        <div className="vortx-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-6">
              <div className="relative aspect-[4/5] max-h-[600px] w-full rounded-xl overflow-hidden bg-muted">
                <AmbientVideo
                  src="/videos/vortx-athlete-walk.mp4"
                  poster="/videos/vortx-athlete-walk.jpg"
                  ariaLabel="VORTX hybrid athlete campaign film"
                  clickToToggle
                  className="object-[center_20%]"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6 max-w-lg">
              <p className="text-xs font-medium tracking-[0.08em] uppercase text-ink-secondary">
                Brand Story
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.02em] leading-[1.12] text-ink">
                For warriors, not watchers.
              </h2>
              <div className="space-y-4 text-sm sm:text-[15px] text-ink-secondary leading-relaxed">
                <p>
                  VORTX was created for hybrid athletes who move seamlessly between heavy strength
                  training, conditioning, and daily life — without changing uniforms or compromising
                  on restraint.
                </p>
                <p>
                  Every silhouette strips away unnecessary noise in favour of disciplined cuts,
                  reliable construction, and quiet confidence.
                </p>
              </div>
              <div className="pt-2">
                <ButtonLink href="/about" variant="outline" size="md">
                  <span>Read Our Story</span>
                  <ArrowRight className="w-4 h-4" />
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5 — PERFORMANCE DETAILS */}
      <section className="py-14 sm:py-20">
        <div className="vortx-container space-y-10">
          <SectionHeader
            eyebrow="Standards"
            title="Built With Restraint"
            subtitle="Every detail from fit architecture to nationwide delivery is kept simple and dependable."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
            {PERFORMANCE_DETAILS.map((item) => (
              <div key={item.title} className="pt-5 border-t border-hairline space-y-2">
                <h3 className="text-[15px] font-semibold text-ink">{item.title}</h3>
                <p className="text-sm text-ink-secondary leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6 — FINAL SHOPPING CTA */}
      <section className="pb-16 sm:pb-24">
        <div className="vortx-container">
          <div className="rounded-xl bg-muted px-6 py-14 sm:px-12 sm:py-20 text-center flex flex-col items-center justify-center space-y-5">
            <p className="text-xs font-medium tracking-[0.08em] uppercase text-ink-secondary">
              VORTX Activewear
            </p>
            <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.02em] text-ink max-w-lg leading-[1.15]">
              Ready for your next session.
            </h2>
            <p className="text-sm sm:text-[15px] text-ink-secondary max-w-md leading-relaxed">
              Explore the full collection of tops, bottoms, and training tanks.
            </p>
            <div className="pt-2">
              <ButtonLink href="/shop" variant="primary" size="lg">
                <span>Shop Collection</span>
                <ArrowRight className="w-4 h-4" />
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
