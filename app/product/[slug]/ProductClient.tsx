'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import { motion } from 'framer-motion';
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
  const { addToCart, openCart, stopProductLoading, user, toggleWishlist, isInWishlist } =
    useStore();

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

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, duration: 22 });
  const containerRef = useRef<HTMLDivElement>(null);
  const zoomLayerRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setActiveImageIndex(emblaApi.selectedScrollSnap());
    onSelect();
    emblaApi.on('select', onSelect);
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi]);

  const selectMediaIndex = useCallback(
    (idx: number) => {
      setActiveImageIndex(idx);
      emblaApi?.scrollTo(idx);
    },
    [emblaApi]
  );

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
        <div className="w-10 h-10 border-2 border-t-vortx-white border-vortx-gray-light rounded-full animate-spin" />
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
    selectMediaIndex(productVideos.length + matchingImgIdx);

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
    const activeZoomLayer = zoomLayerRefs.current[activeImageIndex];
    if (!containerRef.current || !activeZoomLayer) return;
    if (window.innerWidth < 1024) return;
    const { left, top, width, height } = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    activeZoomLayer.style.transformOrigin = `${x}% ${y}%`;
    activeZoomLayer.style.transform = 'scale(1.6)';
  };

  const handleMouseLeave = () => {
    zoomLayerRefs.current.forEach((layer) => {
      if (layer) layer.style.transform = 'scale(1)';
    });
  };

  const prevImage = () => {
    if (emblaApi) {
      emblaApi.scrollPrev();
    } else {
      setActiveImageIndex((prev) => (prev - 1 + mediaItems.length) % mediaItems.length);
    }
  };

  const nextImage = () => {
    if (emblaApi) {
      emblaApi.scrollNext();
    } else {
      setActiveImageIndex((prev) => (prev + 1) % mediaItems.length);
    }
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
    openCart();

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
    <div className="bg-vortx-black min-h-screen text-vortx-white pb-32 sm:pb-24">
      <div className="vortx-container pt-7 sm:pt-12">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 font-mono text-2xs uppercase tracking-[0.16em] text-vortx-gray mb-6 sm:mb-9"
        >
          <Link href="/" className="hover:text-vortx-white transition">
            Home
          </Link>
          <span className="text-vortx-gray-light">/</span>
          <Link href="/shop" className="hover:text-vortx-white transition">
            Shop
          </Link>
          {product.category && (
            <>
              <span className="text-vortx-gray-light">/</span>
              <Link
                href={`/shop?category=${product.category}`}
                className="hover:text-vortx-white transition"
              >
                {product.category.replace('-', ' ')}
              </Link>
            </>
          )}
          <span className="text-vortx-gray-light">/</span>
          <span className="text-vortx-white font-semibold truncate">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* LEFT: GALLERY (7/12) */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4 sm:gap-5 lg:sticky lg:top-28">
            {mediaItems.length > 1 && (
              <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-y-auto sm:max-h-[680px] pb-1 sm:pb-0 sm:w-20 flex-shrink-0 no-scrollbar">
                {mediaItems.map((media, idx) => (
                  <button
                    key={`${media.src}-${idx}`}
                    type="button"
                    onClick={() => selectMediaIndex(idx)}
                    aria-label={
                      media.type === 'video'
                        ? `Play product video ${idx + 1}`
                        : `View image ${idx + 1} of ${mediaItems.length}`
                    }
                    className={`relative w-16 h-20 sm:w-20 sm:h-24 flex-shrink-0 rounded-md bg-vortx-dark border overflow-hidden transition ${
                      activeImageIndex === idx
                        ? 'border-vortx-white opacity-100'
                        : 'border-vortx-gray-light opacity-55 hover:opacity-95'
                    }`}
                  >
                    <Image
                      src={media.type === 'video' ? media.poster || images[0] : media.src}
                      alt={`${product.name} view ${idx + 1}`}
                      fill
                      sizes="80px"
                      className={`object-cover object-top ${
                        media.type === 'video'
                          ? 'contrast-[1.25] saturate-[1.3] brightness-[0.9]'
                          : ''
                      }`}
                    />
                    {media.type === 'video' && (
                      <span className="absolute inset-0 flex items-center justify-center bg-black/35">
                        <span className="w-6 h-6 rounded-full bg-white/95 text-black flex items-center justify-center">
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
                className={`relative aspect-[4/5] w-full rounded-xl border border-vortx-gray-light overflow-hidden group ${
                  isVideoActive ? '' : 'lg:cursor-zoom-in'
                } ${studioPng ? 'bg-[#151518]' : 'bg-vortx-gray-dark'}`}
              >
                <div ref={emblaRef} className="w-full h-full overflow-hidden">
                  <div className="flex h-full">
                    {mediaItems.map((media, idx) => {
                      const itemIsVideo = media.type === 'video';
                      const itemIsStudio = !itemIsVideo && isStudioSpecPng(media.src);
                      return (
                        <div
                          key={`${media.src}-${idx}`}
                          className={`relative flex-[0_0_100%] min-w-0 h-full overflow-hidden ${
                            itemIsStudio ? 'bg-[#151518]' : 'bg-vortx-gray-dark'
                          }`}
                        >
                          <div
                            ref={(el) => {
                              zoomLayerRefs.current[idx] = el;
                            }}
                            className="w-full h-full relative transition-transform duration-200 ease-out"
                          >
                            {itemIsVideo ? (
                              <AmbientVideo
                                src={media.src}
                                poster={media.poster}
                                ariaLabel={`${product.name} in motion`}
                                priority={idx === 0}
                                clickToToggle
                                className="object-center"
                              />
                            ) : (
                              <Image
                                src={media.src}
                                alt={`${product.name} — ${selectedColor || 'view'} ${idx + 1}`}
                                fill
                                priority={idx === 0}
                                sizes="(max-width: 1024px) 100vw, 55vw"
                                className={
                                  itemIsStudio
                                    ? 'object-contain p-5 sm:p-8 select-none'
                                    : 'object-cover object-top select-none'
                                }
                              />
                            )}
                          </div>
                        </div>
                      );
                    })}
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
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-md bg-black/65 backdrop-blur-xs border border-white/15 text-white hover:bg-white hover:text-black flex items-center justify-center transition"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={nextImage}
                      aria-label="Next media"
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-md bg-black/65 backdrop-blur-xs border border-white/15 text-white hover:bg-white hover:text-black flex items-center justify-center transition"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>

                    <div className="absolute bottom-3.5 right-3.5 z-10 px-2.5 py-1 rounded bg-black/70 backdrop-blur-xs border border-white/15 font-mono text-3xs text-white/90 tracking-widest">
                      {String(activeImageIndex + 1).padStart(2, '0')} /{' '}
                      {String(mediaItems.length).padStart(2, '0')}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: SPECIFICATION & PURCHASE PANEL (5/12) */}
          <div className="lg:col-span-5 space-y-7 sm:space-y-8">
            <div className="space-y-3.5 border-b border-vortx-gray-light pb-7">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-2xs uppercase tracking-[0.2em] text-vortx-gray">
                  {[product.category?.replace('-', ' '), product.gender]
                    .filter(Boolean)
                    .join(' · ') || 'VORTX Apparel'}
                </span>
                {currentVariant?.sku && (
                  <span className="font-mono text-3xs text-vortx-gray/80 uppercase">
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
                  <div className="inline-flex rounded-md border border-vortx-gray-light bg-vortx-dark p-1 gap-1">
                    <button
                      type="button"
                      onClick={() => setIsPreOrder(false)}
                      disabled={!product.is_in_stock}
                      className={`px-3.5 py-1.5 rounded font-mono text-2xs font-semibold uppercase tracking-widest transition ${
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
                      className={`px-3.5 py-1.5 rounded font-mono text-2xs font-semibold uppercase tracking-widest transition ${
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

            {/* Colour Selector */}
            {colors.length > 0 && (
              <div className="space-y-3">
                <span className="block font-mono text-2xs font-semibold tracking-[0.18em] text-vortx-gray uppercase">
                  Colour{' '}
                  <span className="text-vortx-white ml-1">— {selectedColor || colors[0]}</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {colors.map((color) => {
                    const active = selectedColor === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => handleSelectColor(color)}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md border font-mono text-2xs font-semibold uppercase tracking-wider transition ${
                          active
                            ? 'border-vortx-white bg-vortx-white/10 text-vortx-white'
                            : 'border-vortx-gray-light bg-vortx-dark text-vortx-gray hover:border-vortx-white/50 hover:text-vortx-white'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-vortx-white/30 flex-shrink-0"
                          style={{ backgroundColor: getColorHex(color) }}
                        />
                        <span>{color}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Selector */}
            {sizes.length > 0 && (
              <SizeSelector
                options={sizeOptions}
                selected={selectedSize}
                onSelect={setSelectedSize}
                onOpenSizeGuide={() => setShowSizeGuide(true)}
                allowOutOfStock={isPreOrder}
              />
            )}

            {/* Availability Status */}
            <div className="flex items-center gap-2 text-xs font-mono text-vortx-gray">
              <span
                className={`w-2 h-2 rounded-full ${
                  isOutOfStock
                    ? 'bg-vortx-red'
                    : isPreOrder
                      ? 'bg-vortx-white'
                      : 'bg-vortx-success'
                }`}
              />
              {isOutOfStock ? (
                <span className="text-vortx-red uppercase tracking-wider font-semibold">
                  Out of stock in this size
                </span>
              ) : isPreOrder ? (
                <span>
                  Pre-order reservation
                  {product.pre_order_date
                    ? ` · Ships ${new Date(product.pre_order_date).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}`
                    : ''}
                </span>
              ) : stockAvailable <= 5 ? (
                <span className="text-vortx-white font-semibold">
                  Low stock — only {stockAvailable} left in {selectedSize}
                </span>
              ) : (
                <span>In stock &amp; ready to dispatch in {BUSINESS.dispatchDays}</span>
              )}
            </div>

            {/* Quantity + Add to Bag + Wishlist (Uncluttered stacked layout on mobile, single row on desktop) */}
            <div className="flex flex-col sm:flex-row sm:items-stretch gap-3 pt-1">
              <div className="flex items-stretch gap-3 sm:contents">
                <QuantitySelector
                  value={qty}
                  onChange={setQty}
                  max={isPreOrder ? 10 : Math.max(1, stockAvailable)}
                  className="sm:order-1"
                />
                <button
                  type="button"
                  onClick={handleWishlist}
                  aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                  className={`flex-1 sm:flex-none sm:w-12 sm:order-3 h-12 px-4 sm:px-0 rounded-md border inline-flex items-center justify-center gap-2 font-mono text-2xs uppercase tracking-wider flex-shrink-0 transition ${
                    wishlisted
                      ? 'border-vortx-red bg-vortx-red text-white'
                      : 'border-vortx-gray-light bg-vortx-dark text-vortx-white hover:border-vortx-white'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
                  <span className="sm:hidden">{wishlisted ? 'Saved' : 'Save'}</span>
                </button>
              </div>
              <Button
                type="button"
                variant="primary"
                size="lg"
                fullWidth
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className="sm:flex-1 sm:order-2 whitespace-nowrap"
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
                          ? 'Reserve Pre-Order'
                          : 'Add to Bag'}
                    </span>
                  </>
                )}
              </Button>
            </div>

            {/* Assurance Row — Clean vertical stack on mobile, 3-col on desktop */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-3 py-5 border-y border-vortx-gray-light font-mono text-2xs sm:text-3xs uppercase tracking-wider text-vortx-gray">
              <div className="flex items-center gap-2.5">
                <Truck className="w-4 h-4 text-vortx-white flex-shrink-0" />
                <span>Free shipping above ₹{BUSINESS.freeShippingAbove.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <RotateCcw className="w-4 h-4 text-vortx-white flex-shrink-0" />
                <span>{BUSINESS.returnWindowDays}-day easy returns</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-vortx-white flex-shrink-0" />
                <span>Razorpay &amp; COD</span>
              </div>
            </div>

            {/* Info Tabs */}
            <div className="space-y-4">
              <div className="flex border-b border-vortx-gray-light gap-6" role="tablist">
                {(
                  [
                    { id: 'details', label: 'Details' },
                    { id: 'shipping', label: 'Shipping' },
                    { id: 'returns', label: 'Returns' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative pb-3 font-mono text-2xs font-bold uppercase tracking-[0.18em] transition-colors ${
                      activeTab === tab.id
                        ? 'text-vortx-white'
                        : 'text-vortx-gray hover:text-vortx-white'
                    }`}
                  >
                    {tab.label}
                    {activeTab === tab.id && (
                      <motion.span
                        layoutId="vortx-pdp-tab-line"
                        transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                        className="absolute bottom-0 inset-x-0 h-[2px] bg-vortx-red"
                      />
                    )}
                  </button>
                ))}
              </div>

              <div className="text-sm text-vortx-gray leading-relaxed space-y-3">
                {activeTab === 'details' && (
                  <>
                    {product.fabric && (
                      <p>
                        <span className="font-semibold text-vortx-white">Fabric: </span>
                        {product.fabric}
                      </p>
                    )}
                    {product.specs && Object.keys(product.specs).length > 0 ? (
                      <dl className="divide-y divide-vortx-gray-light">
                        {Object.entries(product.specs).map(([k, v]) => (
                          <div key={k} className="py-2 flex justify-between gap-4 text-xs font-mono">
                            <dt className="text-vortx-gray uppercase">{k.replace(/_/g, ' ')}</dt>
                            <dd className="text-vortx-white font-semibold text-right">{v}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : (
                      <p>
                        Engineered for hybrid athletes across heavy strength sessions, running, and
                        everyday movement. Check the Size Guide for exact garment measurements.
                      </p>
                    )}
                  </>
                )}

                {activeTab === 'shipping' && (
                  <p>
                    {product.shipping ||
                      `Dispatched within ${BUSINESS.dispatchDays} and delivered within ${BUSINESS.deliveryDays} across India. Standard shipping is ₹${BUSINESS.shippingFee}, and complimentary on orders above ₹${BUSINESS.freeShippingAbove.toLocaleString('en-IN')}.`}
                  </p>
                )}

                {activeTab === 'returns' && (
                  <p>
                    Eligible for return or size exchange within {BUSINESS.returnWindowDays} days of
                    delivery, provided the garment is unused, unwashed, and in original packaging
                    with tags intact.{' '}
                    <Link
                      href="/refund-policy"
                      className="text-vortx-white underline underline-offset-4"
                    >
                      Read full policy
                    </Link>
                    .
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedItems.length > 0 && (
          <section className="mt-24 pt-16 border-t border-vortx-gray-light space-y-10">
            <div className="flex items-end justify-between">
              <h2 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-vortx-white">
                Complete The Kit
              </h2>
              <Link
                href="/shop"
                className="font-mono text-2xs font-semibold uppercase tracking-[0.16em] text-vortx-white underline underline-offset-4"
              >
                Shop All →
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-10 sm:gap-x-7">
              {relatedItems.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Add-to-Bag Bar */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-vortx-dark/95 backdrop-blur-md border-t border-vortx-gray-light px-5 py-3.5 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="font-sans text-xs font-bold uppercase text-vortx-white truncate">
            {product.name}
          </p>
          <p className="font-mono text-sm font-bold text-vortx-white">
            {formatPrice(product.price)}
          </p>
        </div>
        <Button
          type="button"
          variant="primary"
          size="md"
          disabled={isOutOfStock}
          onClick={handleAddToCart}
          className="flex-shrink-0"
        >
          {isOutOfStock ? 'Sold Out' : isPreOrder ? 'Pre-Order' : 'Add to Bag'}
        </Button>
      </div>

      <SizeGuideModal
        open={showSizeGuide}
        onClose={() => setShowSizeGuide(false)}
        productName={product.name}
        productSlug={product.slug}
      />
    </div>
  );
}
