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
      <div className="min-h-[80vh] flex items-center justify-center bg-canvas">
        <div className="w-8 h-8 border-2 border-t-ink border-hairline rounded-full animate-spin" />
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
    zoomLayerRef.current.style.transform = 'scale(1.55)';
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

  const formatCategory = (cat?: string) =>
    cat ? cat.replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : '';

  return (
    <div className="bg-canvas min-h-screen text-ink pb-28 sm:pb-20">
      <div className="vortx-container pt-6 sm:pt-10">
        {/* Clean Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary mb-6 sm:mb-8"
        >
          <Link href="/" className="hover:text-ink transition-colors">
            Home
          </Link>
          <span className="text-ink-secondary/40">/</span>
          <Link href="/shop" className="hover:text-ink transition-colors">
            Shop
          </Link>
          {product.category && (
            <>
              <span className="text-ink-secondary/40">/</span>
              <Link
                href={`/shop?category=${product.category}`}
                className="hover:text-ink transition-colors"
              >
                {formatCategory(product.category)}
              </Link>
            </>
          )}
          <span className="text-ink-secondary/40">/</span>
          <span className="text-ink font-medium truncate">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* LEFT: PRODUCT GALLERY (7/12) */}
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
                    className={`relative w-16 h-20 sm:w-20 sm:h-24 flex-shrink-0 rounded-md bg-muted border overflow-hidden transition-all ${
                      activeImageIndex === idx
                        ? 'border-ink opacity-100'
                        : 'border-hairline opacity-65 hover:opacity-100'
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
                      <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                        <span className="w-6 h-6 rounded-full bg-white/95 text-[#202020] flex items-center justify-center">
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
                className={`relative aspect-[4/5] w-full rounded-xl overflow-hidden group ${
                  isVideoActive ? '' : 'lg:cursor-zoom-in'
                } ${studioPng ? 'bg-[#1A1A1D]' : 'bg-muted'}`}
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
                          studioPng ? 'object-contain p-6 sm:p-10' : 'object-cover object-top'
                        }
                      />
                    )}
                  </div>
                </div>

                {product.badge && (
                  <div className="absolute top-3.5 left-3.5 z-10 pointer-events-none flex items-center gap-2">
                    <Badge tone="solid">
                      {product.badge.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())}
                    </Badge>
                    {isVideoActive && <Badge tone="outline">Motion</Badge>}
                  </div>
                )}

                {mediaItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={prevImage}
                      aria-label="Previous media"
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-md bg-surface/90 text-ink hover:bg-surface flex items-center justify-center shadow-xs transition"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={nextImage}
                      aria-label="Next media"
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-md bg-surface/90 text-ink hover:bg-surface flex items-center justify-center shadow-xs transition"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>

                    <div className="absolute bottom-3.5 right-3.5 z-10 px-2.5 py-1 rounded-md bg-surface/90 text-ink text-xs font-medium tabular-nums shadow-xs">
                      {String(activeImageIndex + 1).padStart(2, '0')} /{' '}
                      {String(mediaItems.length).padStart(2, '0')}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: PRODUCT DETAILS & PURCHASE PANEL (5/12) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3 border-b border-hairline pb-6">
              <div className="flex items-center justify-between gap-3 text-xs text-ink-secondary">
                <span>
                  {[formatCategory(product.category), product.gender ? product.gender.charAt(0).toUpperCase() + product.gender.slice(1) : '']
                    .filter(Boolean)
                    .join(' · ') || 'VORTX Activewear'}
                </span>
                {currentVariant?.sku && (
                  <span className="tabular-nums text-ink-secondary/80">{currentVariant.sku}</span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-ink leading-tight">
                {product.name}
              </h1>

              <div className="flex items-baseline flex-wrap gap-2.5 pt-0.5 tabular-nums">
                <span className="text-2xl font-semibold text-ink">
                  {formatPrice(product.price)}
                </span>
                {product.mrp && product.mrp > product.price && (
                  <>
                    <span className="text-sm text-ink-secondary line-through">
                      {formatPrice(product.mrp)}
                    </span>
                    {product.discount_percent ? (
                      <span className="text-xs font-medium text-accent">
                        Save {product.discount_percent}%
                      </span>
                    ) : null}
                  </>
                )}
              </div>

              {product.pre_order_available && (
                <div className="pt-2">
                  <div className="inline-flex rounded-lg border border-hairline bg-surface p-1 gap-1">
                    <button
                      type="button"
                      onClick={() => setIsPreOrder(false)}
                      disabled={!product.is_in_stock}
                      className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                        !isPreOrder && product.is_in_stock
                          ? 'bg-ink text-surface'
                          : 'text-ink-secondary hover:text-ink disabled:opacity-40'
                      }`}
                    >
                      In Stock
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsPreOrder(true)}
                      className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                        isPreOrder
                          ? 'bg-ink text-surface'
                          : 'text-ink-secondary hover:text-ink'
                      }`}
                    >
                      Pre-Order
                    </button>
                  </div>
                </div>
              )}
            </div>

            {product.description && (
              <p className="text-sm sm:text-[15px] text-ink-secondary leading-relaxed">
                {product.description}
              </p>
            )}

            {/* Colour Selector */}
            {colors.length > 0 && (
              <div className="space-y-2.5">
                <span className="block text-xs font-medium text-ink-secondary">
                  Colour{' '}
                  <span className="text-ink font-semibold ml-1">{selectedColor || colors[0]}</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {colors.map((color) => {
                    const active = selectedColor === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => handleSelectColor(color)}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors ${
                          active
                            ? 'border-ink bg-surface text-ink'
                            : 'border-hairline bg-surface/60 text-ink-secondary hover:border-ink/40 hover:text-ink'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-ink/20 flex-shrink-0"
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
            <div className="flex items-center gap-2 text-xs text-ink-secondary">
              <span
                className={`w-2 h-2 rounded-full ${
                  isOutOfStock
                    ? 'bg-accent'
                    : isPreOrder
                      ? 'bg-ink'
                      : 'bg-vortx-success'
                }`}
              />
              {isOutOfStock ? (
                <span className="text-accent font-medium">
                  Currently out of stock in this size
                </span>
              ) : isPreOrder ? (
                <span>
                  Pre-order reservation
                  {product.pre_order_date
                    ? ` · Estimated dispatch ${new Date(
                        product.pre_order_date
                      ).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}`
                    : ''}
                </span>
              ) : stockAvailable <= 5 ? (
                <span className="text-ink font-medium">
                  Low stock — only {stockAvailable} left in size {selectedSize}
                </span>
              ) : (
                <span>In stock and ready to dispatch in {BUSINESS.dispatchDays}</span>
              )}
            </div>

            {/* Quantity + Add to Bag + Wishlist */}
            <div className="flex items-stretch gap-2.5 pt-1">
              <QuantitySelector
                value={qty}
                onChange={setQty}
                max={isPreOrder ? 10 : Math.max(1, stockAvailable)}
              />
              <Button
                type="button"
                variant="primary"
                size="lg"
                fullWidth
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className="flex-1"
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
              <button
                type="button"
                onClick={handleWishlist}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                className={`w-12 h-12 rounded-lg border flex items-center justify-center flex-shrink-0 transition-colors ${
                  wishlisted
                    ? 'border-accent bg-accent text-white'
                    : 'border-hairline bg-surface text-ink hover:border-ink/40'
                }`}
              >
                <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Quiet Assurance Strip */}
            <div className="grid grid-cols-3 gap-3 py-4 border-y border-hairline text-xs text-ink-secondary">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-ink flex-shrink-0" />
                <span>Free above ₹{BUSINESS.freeShippingAbove.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-ink flex-shrink-0" />
                <span>{BUSINESS.returnWindowDays}-day returns</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-ink flex-shrink-0" />
                <span>Razorpay &amp; COD</span>
              </div>
            </div>

            {/* Underline Info Tabs */}
            <div className="space-y-4">
              <div className="flex border-b border-hairline gap-6" role="tablist">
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
                    className={`pb-3 text-sm font-medium border-b-2 -mb-[1px] transition-colors ${
                      activeTab === tab.id
                        ? 'border-ink text-ink'
                        : 'border-transparent text-ink-secondary hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="text-sm text-ink-secondary leading-relaxed space-y-3">
                {activeTab === 'details' && (
                  <>
                    {product.fabric && (
                      <p>
                        <span className="font-medium text-ink">Fabric: </span>
                        {product.fabric}
                      </p>
                    )}
                    {product.specs && Object.keys(product.specs).length > 0 ? (
                      <dl className="divide-y divide-hairline">
                        {Object.entries(product.specs).map(([k, v]) => (
                          <div key={k} className="py-2 flex justify-between gap-4 text-sm">
                            <dt className="text-ink-secondary capitalize">{k.replace(/_/g, ' ')}</dt>
                            <dd className="text-ink font-medium text-right">{v}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : (
                      <p>
                        Designed for hybrid athletes across heavy strength work, conditioning, and
                        daily wear. See our size guide for exact garment measurements.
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
                      className="text-ink underline underline-offset-4"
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
          <section className="mt-20 pt-14 border-t border-hairline space-y-8">
            <div className="flex items-end justify-between">
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-ink">
                You May Also Like
              </h2>
              <Link
                href="/shop"
                className="text-sm font-medium text-ink underline underline-offset-4 decoration-ink/30 hover:decoration-ink"
              >
                Shop all
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-8 sm:gap-x-6">
              {relatedItems.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Add-to-Bag Bar */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-surface/95 backdrop-blur-sm border-t border-hairline px-4 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-ink-secondary truncate">{product.name}</p>
          <p className="text-sm font-semibold text-ink tabular-nums">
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
