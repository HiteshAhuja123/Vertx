'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  ShieldCheck,
  Truck,
  RotateCcw,
  Heart,
  ChevronLeft,
  ChevronRight,
  Check,
  ShoppingBag,
  Play,
} from 'lucide-react';
import { fetchSupabaseProducts } from '@/lib/supabase';
import { useStore } from '@/components/StoreContext';
import { formatPrice } from '@/products';
import { BUSINESS } from '@/lib/business';
import { getColorHex, getImageIndexForColor, isStudioSpecPng } from '@/lib/design';
import { ProductCard, type ProductCardProduct } from '@/components/commerce/ProductCard';
import { SizeSelector } from '@/components/commerce/SizeSelector';
import { QuantitySelector } from '@/components/commerce/QuantitySelector';
import { SizeGuideModal } from '@/components/commerce/SizeGuideModal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AmbientVideo } from '@/components/ui/AmbientVideo';

interface GalleryMediaItem {
  type: 'image' | 'video';
  src: string;
  poster?: string;
}

const PRODUCT_VIDEOS_BY_SLUG: Record<string, GalleryMediaItem[]> = {
  'vortx-2-in-1-shorts': [
    {
      type: 'video',
      src: '/videos/vortx-shorts-action.mp4',
      poster: '/videos/vortx-shorts-action.jpg',
    },
    {
      type: 'video',
      src: '/videos/vortx-shorts-squat.mp4',
      poster: '/videos/vortx-shorts-squat.jpg',
    },
  ],
};

interface ProductVariant {
  id: string;
  size: string;
  color: string;
  stock: number;
  sku: string;
}

interface ProductData extends ProductCardProduct {
  description?: string;
  fabric?: string;
  specs?: Record<string, string>;
  shipping?: string;
  is_in_stock?: boolean;
  variants?: ProductVariant[];
}

interface ProductClientProps {
  initialProduct: ProductData;
}

export default function ProductClient({ initialProduct }: ProductClientProps) {
  const params = useParams();
  const router = useRouter();
  const { addToCart, stopProductLoading, user, toggleWishlist, isInWishlist } = useStore();

  const product = initialProduct;
  const firstAvailableVariant =
    initialProduct?.variants?.find((v) => v.stock > 0) || initialProduct?.variants?.[0];

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(firstAvailableVariant?.size || '');
  const [selectedColor, setSelectedColor] = useState(firstAvailableVariant?.color || '');
  const [qty, setQty] = useState(1);
  const [isPreOrder, setIsPreOrder] = useState(Boolean(initialProduct?.pre_order_available));

  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'shipping' | 'returns'>('details');
  const [relatedItems, setRelatedItems] = useState<ProductCardProduct[]>([]);
  const [justAdded, setJustAdded] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const zoomLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
    stopProductLoading();

    const loadRelated = async () => {
      try {
        const prods = await fetchSupabaseProducts();
        const related = (prods || [])
          .filter((p: ProductCardProduct) => p.id !== initialProduct.id)
          .slice(0, 3);
        setRelatedItems(related);
      } catch {
        setRelatedItems([]);
      }
    };
    loadRelated();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialProduct.id, params.slug]);

  if (!product) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-vortx-black">
        <div className="w-10 h-10 border-2 border-t-vortx-white border-vortx-white/20 rounded-full animate-spin" />
      </div>
    );
  }

  const images =
    product.images && product.images.length > 0 ? product.images : ['/images/site/hero.jpg'];
  const productVideos = PRODUCT_VIDEOS_BY_SLUG[product.slug] || [];
  const mediaItems: GalleryMediaItem[] = [
    ...productVideos,
    ...images.map((src) => ({ type: 'image' as const, src })),
  ];
  const activeMedia = mediaItems[activeImageIndex] || mediaItems[0];
  const activeImageSrc = activeMedia.src;
  const isVideoActive = activeMedia.type === 'video';
  const studioPng = !isVideoActive && isStudioSpecPng(activeImageSrc);

  const sizes = Array.from(new Set(product.variants?.map((v) => v.size) || []));
  const colors = Array.from(new Set(product.variants?.map((v) => v.color) || []));

  const handleSelectColor = (color: string) => {
    setSelectedColor(color);
    const matchingImgIdx = getImageIndexForColor(images, color);
    setActiveImageIndex(productVideos.length + matchingImgIdx);

    const matchingVariant = product.variants?.find(
      (v) => v.color === color && v.size === selectedSize
    );
    if (!matchingVariant) {
      const firstForColor =
        product.variants?.find((v) => v.color === color && v.stock > 0) ||
        product.variants?.find((v) => v.color === color);
      if (firstForColor) setSelectedSize(firstForColor.size);
    }
  };

  const currentVariant =
    product.variants?.find((v) => v.size === selectedSize && v.color === selectedColor) ||
    product.variants?.find((v) => v.size === selectedSize) ||
    product.variants?.[0];

  const stockAvailable = currentVariant ? currentVariant.stock : 0;
  const isOutOfStock = !isPreOrder && stockAvailable === 0;
  const wishlisted = isInWishlist(product.id);

  const sizeOptions = sizes.map((size) => {
    const variantForSize = product.variants?.find(
      (v) => v.size === size && (!selectedColor || v.color === selectedColor)
    );
    return {
      size,
      available: (variantForSize?.stock ?? 0) > 0,
      stock: variantForSize?.stock ?? 0,
    };
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current || !zoomLayerRef.current) return;
    if (window.innerWidth < 1024) return;
    const { left, top, width, height } = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    zoomLayerRef.current.style.transformOrigin = `${x}% ${y}%`;
    zoomLayerRef.current.style.transform = 'scale(1.6)';
  };

  const handleMouseLeave = () => {
    if (!zoomLayerRef.current) return;
    zoomLayerRef.current.style.transform = 'scale(1)';
  };

  const prevImage = () => {
    setActiveImageIndex((prev) => (prev - 1 + mediaItems.length) % mediaItems.length);
  };

  const nextImage = () => {
    setActiveImageIndex((prev) => (prev + 1) % mediaItems.length);
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    const activeSize = selectedSize || sizes[0] || 'M';
    const activeColor = selectedColor || colors[0] || 'Jet Black';
    const colorMatchedImage = images[getImageIndexForColor(images, activeColor)] || images[0];

    addToCart(
      {
        id: product.id,
        variantId: currentVariant?.id || product.id,
        name: product.name,
        price: product.price,
        mrp: product.mrp,
        size: activeSize,
        color: activeColor,
        image: colorMatchedImage,
        sku: currentVariant?.sku || '',
        isPreOrder,
        preOrderDate: product.pre_order_date,
      },
      qty
    );

    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  const handleWishlist = () => {
    if (!user) {
      router.push(`/auth?redirect=product/${product.slug}`);
      return;
    }
    toggleWishlist(product.id);
  };

  return (
    <div className="bg-vortx-black min-h-screen text-vortx-white pb-28 sm:pb-20">
      <div className="vortx-container pt-5 sm:pt-10">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 font-mono text-2xs uppercase tracking-[0.16em] text-vortx-gray mb-5 sm:mb-8"
        >
          <Link href="/" className="hover:text-vortx-white transition">
            Home
          </Link>
          <span className="text-vortx-white/25">/</span>
          <Link href="/shop" className="hover:text-vortx-white transition">
            Shop
          </Link>
          {product.category && (
            <>
              <span className="text-vortx-white/25">/</span>
              <Link
                href={`/shop?category=${product.category}`}
                className="hover:text-vortx-white transition"
              >
                {product.category.replace('-', ' ')}
              </Link>
            </>
          )}
          <span className="text-vortx-white/25">/</span>
          <span className="text-vortx-white font-semibold truncate">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* LEFT: FULL-COLOUR PRODUCT GALLERY (7/12) */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-3 sm:gap-4 lg:sticky lg:top-24">
            {mediaItems.length > 1 && (
              <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-y-auto sm:max-h-[680px] pb-1 sm:pb-0 sm:w-20 flex-shrink-0 no-scrollbar">
                {mediaItems.map((media, idx) => (
                  <button
                    key={`${media.src}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    aria-label={
                      media.type === 'video'
                        ? `Play product video ${idx + 1}`
                        : `View image ${idx + 1} of ${mediaItems.length}`
                    }
                    className={`relative w-16 h-20 sm:w-20 sm:h-24 flex-shrink-0 bg-vortx-dark border overflow-hidden transition ${
                      activeImageIndex === idx
                        ? 'border-vortx-white opacity-100'
                        : 'border-vortx-white/15 opacity-55 hover:opacity-90'
                    }`}
                  >
                    <Image
                      src={media.type === 'video' ? media.poster || images[0] : media.src}
                      alt={`${product.name} view ${idx + 1}`}
                      fill
                      sizes="80px"
                      className={`object-cover object-top ${
                        media.type === 'video' ? 'contrast-[1.25] saturate-[1.3] brightness-[0.9]' : ''
                      }`}
                    />
                    {media.type === 'video' && (
                      <span className="absolute inset-0 flex items-center justify-center bg-black/35">
                        <span className="w-6 h-6 bg-white/90 text-black flex items-center justify-center">
                          <Play className="w-3 h-3 fill-current ml-0.5" />
                        </span>
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}

            <div className="flex-1 min-w-0">
              <div
                ref={containerRef}
                onMouseMove={isVideoActive ? undefined : handleMouseMove}
                onMouseLeave={isVideoActive ? undefined : handleMouseLeave}
                className={`relative aspect-[4/5] w-full border border-vortx-white/10 overflow-hidden group ${
                  isVideoActive ? '' : 'lg:cursor-zoom-in'
                } ${studioPng ? 'bg-[#141417]' : 'bg-vortx-gray-dark'}`}
              >
                <div
                  ref={zoomLayerRef}
                  className="w-full h-full relative transition-transform duration-200 ease-out"
                >
                  <div key={activeImageSrc} className="w-full h-full relative">
                    {isVideoActive ? (
                      <AmbientVideo
                        src={activeMedia.src}
                        poster={activeMedia.poster}
                        ariaLabel={`${product.name} in motion`}
                        priority
                        clickToToggle
                        className="object-center"
                      />
                    ) : (
                      <Image
                        src={activeImageSrc}
                        alt={`${product.name} — ${selectedColor || 'view'}`}
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 55vw"
                        className={
                          studioPng ? 'object-contain p-5 sm:p-8' : 'object-cover object-top'
                        }
                      />
                    )}
                  </div>
                </div>

                {product.badge && (
                  <div className="absolute top-3.5 left-3.5 z-10 pointer-events-none flex items-center gap-2">
                    <Badge tone="solid">{product.badge}</Badge>
                    {isVideoActive && <Badge tone="outline">IN MOTION</Badge>}
                  </div>
                )}

                {mediaItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={prevImage}
                      aria-label="Previous media"
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 bg-black/60 backdrop-blur-xs border border-white/15 text-white hover:bg-white hover:text-black flex items-center justify-center transition"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={nextImage}
                      aria-label="Next media"
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 bg-black/60 backdrop-blur-xs border border-white/15 text-white hover:bg-white hover:text-black flex items-center justify-center transition"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>

                    <div className="absolute bottom-3.5 right-3.5 z-10 px-2.5 py-1 bg-black/70 backdrop-blur-xs border border-white/15 font-mono text-3xs text-white/90 tracking-widest">
                      {String(activeImageIndex + 1).padStart(2, '0')} /{' '}
                      {String(mediaItems.length).padStart(2, '0')}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: SPECIFICATION & PURCHASE PANEL (5/12) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3 border-b border-vortx-white/10 pb-6">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-2xs uppercase tracking-[0.2em] text-vortx-gray">
                  {[product.category?.replace('-', ' '), product.gender]
                    .filter(Boolean)
                    .join(' · ') || 'VORTX Apparel'}
                </span>
                {currentVariant?.sku && (
                  <span className="font-mono text-3xs text-vortx-gray/70 uppercase">
                    SKU: {currentVariant.sku}
                  </span>
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-vortx-white uppercase leading-[1.02]">
                {product.name}
              </h1>

              <div className="flex items-baseline flex-wrap gap-3 pt-1 font-mono">
                <span className="text-2xl sm:text-3xl font-bold text-vortx-white">
                  {formatPrice(product.price)}
                </span>
                {product.mrp && product.mrp > product.price && (
                  <>
                    <span className="text-sm text-vortx-gray line-through">
                      {formatPrice(product.mrp)}
                    </span>
                    {product.discount_percent ? (
                      <Badge tone="signal">SAVE {product.discount_percent}%</Badge>
                    ) : null}
                  </>
                )}
              </div>

              {product.pre_order_available && (
                <div className="pt-2">
                  <div className="inline-flex border border-vortx-white/20 bg-vortx-dark">
                    <button
                      type="button"
                      onClick={() => setIsPreOrder(false)}
                      disabled={!product.is_in_stock}
                      className={`px-3.5 py-2 font-mono text-2xs font-semibold uppercase tracking-widest transition ${
                        !isPreOrder && product.is_in_stock
                          ? 'bg-vortx-white text-vortx-black'
                          : 'text-vortx-gray hover:text-vortx-white disabled:opacity-40'
                      }`}
                    >
                      In Stock
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsPreOrder(true)}
                      className={`px-3.5 py-2 font-mono text-2xs font-semibold uppercase tracking-widest transition ${
                        isPreOrder
                          ? 'bg-vortx-white text-vortx-black'
                          : 'text-vortx-gray hover:text-vortx-white'
                      }`}
                    >
                      Pre-Order
                    </button>
                  </div>
                </div>
              )}
            </div>

            {product.description && (
              <p className="text-sm sm:text-base text-vortx-gray leading-relaxed">
                {product.description}
              </p>
            )}

            {colors.length > 0 && (
              <div className="space-y-3">
                <span className="font-mono text-2xs font-semibold tracking-[0.18em] text-vortx-gray uppercase block">
                  Colour — <span className="text-vortx-white">{selectedColor}</span>
                </span>
                <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Select colour">
                  {colors.map((color) => {
                    const active = selectedColor === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => handleSelectColor(color)}
                        className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 border font-mono text-xs uppercase tracking-wider transition ${
                          active
                            ? 'border-vortx-white bg-vortx-white/10 text-vortx-white font-semibold'
                            : 'border-vortx-white/15 bg-vortx-dark/60 text-vortx-gray hover:border-vortx-white/50 hover:text-vortx-white'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-vortx-white/35 flex-shrink-0"
                          style={{ backgroundColor: getColorHex(color) }}
                        />
                        <span>{color}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {sizes.length > 0 && (
              <SizeSelector
                options={sizeOptions}
                selected={selectedSize}
                onSelect={setSelectedSize}
                onOpenSizeGuide={() => setShowSizeGuide(true)}
                allowOutOfStock={isPreOrder}
              />
            )}

            {!isPreOrder && (
              <div className="flex items-center gap-2 text-xs font-mono">
                <span
                  className={`w-2 h-2 rounded-full ${
                    stockAvailable === 0
                      ? 'bg-vortx-red'
                      : stockAvailable < 5
                      ? 'bg-amber-400'
                      : 'bg-vortx-success'
                  }`}
                />
                <span className="text-vortx-gray">
                  {stockAvailable === 0
                    ? 'Out of stock in this selection.'
                    : stockAvailable < 5
                    ? `Low stock — only ${stockAvailable} remaining in ${selectedSize}.`
                    : `In stock & ready to dispatch in ${BUSINESS.dispatchDays}.`}
                </span>
              </div>
            )}

            {isPreOrder && (
              <div className="p-3.5 border border-vortx-white/15 bg-vortx-dark text-xs font-mono text-vortx-gray">
                Pre-order reservation.{' '}
                {product.pre_order_date
                  ? `Estimated dispatch: ${new Date(product.pre_order_date).toLocaleDateString(
                      'en-IN',
                      { day: 'numeric', month: 'long', year: 'numeric' }
                    )}.`
                  : 'Ships on the scheduled release date.'}
              </div>
            )}

            <div className="hidden sm:flex items-center gap-3 pt-2">
              <QuantitySelector
                value={qty}
                onChange={setQty}
                min={1}
                max={isPreOrder ? 10 : Math.max(1, stockAvailable)}
              />
              <Button
                type="button"
                variant="primary"
                size="lg"
                fullWidth
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className="h-12"
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      {isOutOfStock
                        ? 'Out of Stock'
                        : isPreOrder
                        ? 'Pre-Order Now'
                        : 'Add to Bag'}
                    </span>
                  </>
                )}
              </Button>
              <button
                type="button"
                onClick={handleWishlist}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                className={`h-12 w-12 flex-shrink-0 border flex items-center justify-center transition ${
                  wishlisted
                    ? 'border-vortx-red bg-vortx-red text-white'
                    : 'border-vortx-white/20 bg-vortx-dark text-vortx-white hover:border-vortx-white'
                }`}
              >
                <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-vortx-white/10">
              <div className="p-3 bg-vortx-dark/60 border border-vortx-white/8 space-y-1">
                <Truck className="w-4 h-4 text-vortx-white" />
                <p className="font-mono text-3xs font-semibold uppercase text-vortx-white">
                  Fast Dispatch
                </p>
                <p className="text-[11px] text-vortx-gray leading-snug">{BUSINESS.dispatchDays}</p>
              </div>
              <div className="p-3 bg-vortx-dark/60 border border-vortx-white/8 space-y-1">
                <RotateCcw className="w-4 h-4 text-vortx-white" />
                <p className="font-mono text-3xs font-semibold uppercase text-vortx-white">
                  {BUSINESS.returnWindowDays}-Day Returns
                </p>
                <p className="text-[11px] text-vortx-gray leading-snug">Unworn &amp; tagged</p>
              </div>
              <div className="p-3 bg-vortx-dark/60 border border-vortx-white/8 space-y-1">
                <ShieldCheck className="w-4 h-4 text-vortx-white" />
                <p className="font-mono text-3xs font-semibold uppercase text-vortx-white">
                  Razorpay Safe
                </p>
                <p className="text-[11px] text-vortx-gray leading-snug">UPI, Cards &amp; COD</p>
              </div>
            </div>

            <div className="border border-vortx-white/10 bg-vortx-dark/40">
              <div className="grid grid-cols-3 border-b border-vortx-white/10">
                {[
                  { id: 'details' as const, label: 'Details' },
                  { id: 'shipping' as const, label: 'Shipping' },
                  { id: 'returns' as const, label: 'Returns' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-3.5 font-mono text-2xs font-semibold uppercase tracking-[0.16em] transition relative ${
                      activeTab === tab.id
                        ? 'text-vortx-white bg-vortx-white/[0.04]'
                        : 'text-vortx-gray hover:text-vortx-white'
                    }`}
                  >
                    {tab.label}
                    {activeTab === tab.id && (
                      <span className="absolute bottom-0 inset-x-0 h-[2px] bg-vortx-red" />
                    )}
                  </button>
                ))}
              </div>

              <div className="p-5 text-sm text-vortx-gray leading-relaxed space-y-3">
                {activeTab === 'details' && (
                  <>
                    <p>{product.description}</p>
                    {product.fabric && (
                      <p className="font-mono text-xs text-vortx-white pt-1">
                        Material: {product.fabric}
                      </p>
                    )}
                    {product.specs && Object.keys(product.specs).length > 0 && (
                      <dl className="pt-2 space-y-2 font-mono text-xs border-t border-vortx-white/10">
                        {Object.entries(product.specs).map(([k, v]) => (
                          <div key={k} className="flex justify-between gap-4">
                            <dt className="text-vortx-gray uppercase">{k}</dt>
                            <dd className="text-vortx-white text-right">{v}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowSizeGuide(true)}
                      className="inline-block font-mono text-2xs uppercase tracking-widest text-vortx-white underline underline-offset-4 pt-1"
                    >
                      View Garment Size Measurements →
                    </button>
                  </>
                )}

                {activeTab === 'shipping' && (
                  <div className="space-y-2">
                    <p>
                      Orders are dispatched within{' '}
                      <span className="text-vortx-white font-medium">{BUSINESS.dispatchDays}</span>{' '}
                      and typically delivered in{' '}
                      <span className="text-vortx-white font-medium">{BUSINESS.deliveryDays}</span>{' '}
                      across India.
                    </p>
                    <p>
                      Standard shipping is {formatPrice(BUSINESS.shippingFee)} per order, and{' '}
                      <span className="text-vortx-white font-medium">
                        FREE on orders above {formatPrice(BUSINESS.freeShippingAbove)}
                      </span>{' '}
                      (after discounts).
                    </p>
                    <Link
                      href="/shipping-policy"
                      className="inline-block font-mono text-2xs uppercase tracking-widest text-vortx-white underline underline-offset-4 pt-1"
                    >
                      Full Shipping Policy →
                    </Link>
                  </div>
                )}

                {activeTab === 'returns' && (
                  <div className="space-y-2">
                    <p>
                      Request a return or exchange within{' '}
                      <span className="text-vortx-white font-medium">
                        {BUSINESS.returnWindowDays} days
                      </span>{' '}
                      of delivery. Items must be unused, unwashed, with tags and original packaging.
                    </p>
                    <p>
                      Damaged or incorrect deliveries are replaced or refunded at no extra cost.
                    </p>
                    <Link
                      href="/refund-policy"
                      className="inline-block font-mono text-2xs uppercase tracking-widest text-vortx-white underline underline-offset-4 pt-1"
                    >
                      Full Return &amp; Refund Policy →
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {relatedItems.length > 0 && (
          <section className="mt-16 sm:mt-24 pt-12 border-t border-vortx-white/10 space-y-8">
            <div className="flex items-end justify-between gap-4">
              <div className="space-y-1.5">
                <p className="font-mono text-2xs uppercase tracking-[0.22em] text-vortx-gray">
                  Complete The Kit
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-vortx-white">
                  You May Also Need
                </h2>
              </div>
              <Link
                href="/shop"
                className="font-mono text-2xs uppercase tracking-widest text-vortx-gray hover:text-vortx-white underline underline-offset-4"
              >
                Shop All
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
              {relatedItems.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* MOBILE STICKY PURCHASE BAR */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-vortx-black/95 backdrop-blur-md border-t border-vortx-white/15 px-3.5 py-2.5 flex items-center gap-2 elevated">
        <QuantitySelector
          size="sm"
          value={qty}
          onChange={setQty}
          min={1}
          max={isPreOrder ? 10 : Math.max(1, stockAvailable)}
        />
        <Button
          type="button"
          variant="primary"
          size="md"
          fullWidth
          disabled={isOutOfStock}
          onClick={handleAddToCart}
          className="h-10 text-2xs"
        >
          {isOutOfStock
            ? 'Out of Stock'
            : isPreOrder
            ? `Pre-Order · ${formatPrice(product.price * qty)}`
            : `Add · ${formatPrice(product.price * qty)}`}
        </Button>
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`h-10 w-10 flex-shrink-0 border flex items-center justify-center ${
            wishlisted
              ? 'border-vortx-red bg-vortx-red text-white'
              : 'border-vortx-white/20 text-vortx-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      <SizeGuideModal
        open={showSizeGuide}
        onClose={() => setShowSizeGuide(false)}
        productName={product.name || ''}
        productSlug={product.slug || ''}
      />
    </div>
  );
}
