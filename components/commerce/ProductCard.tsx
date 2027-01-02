'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ShoppingBag, Heart, Plus } from 'lucide-react';
import { formatPrice } from '@/products';
import { useStore } from '@/components/StoreContext';
import { Badge } from '@/components/ui/Badge';
import { getColorHex, getSecondaryProductImage, isStudioSpecPng } from '@/lib/design';

export interface ProductCardVariant {
  id: string;
  size: string;
  color: string;
  stock: number;
  sku: string;
}

export interface ProductCardProduct {
  id: string;
  slug: string;
  name: string;
  images?: string[];
  price: number;
  mrp?: number;
  discount_percent?: number;
  badge?: string;
  category?: string;
  gender?: string;
  pre_order_available?: boolean;
  pre_order_date?: string;
  variants?: ProductCardVariant[];
}

interface ProductCardProps {
  product: ProductCardProduct;
  variant?: 'default' | 'compact';
  priority?: boolean;
}

export function ProductCard({
  product,
  variant = 'default',
  priority = false,
}: ProductCardProps) {
  const router = useRouter();
  const { addToCart, openCart, user, toggleWishlist, isInWishlist } = useStore();

  const isPreOrder = !!product.pre_order_available;
  const totalStock = product.variants?.reduce((acc, v) => acc + v.stock, 0) ?? 0;
  const isOutOfStock = !isPreOrder && totalStock === 0;

  const quickVariant =
    product.variants?.find((v) => v.stock > 0) || product.variants?.[0];

  const uniqueColors = Array.from(
    new Set(product.variants?.map((v) => v.color).filter(Boolean) || [])
  );

  // Deduplicated sizes preserving variant order with availability status
  const uniqueSizes = Array.from(
    new Set(product.variants?.map((v) => v.size).filter(Boolean) || [])
  ).map((size) => {
    const match =
      product.variants?.find((v) => v.size === size && v.stock > 0) ||
      product.variants?.find((v) => v.size === size);
    return {
      size,
      variant: match,
      available: isPreOrder || (match?.stock ?? 0) > 0,
    };
  });

  const primaryImage = product.images?.[0] || '/images/site/hero.jpg';
  const secondaryImage = getSecondaryProductImage(product.images);
  const studioPng = isStudioSpecPng(primaryImage);
  const href = `/product/${product.slug}`;
  const wishlisted = isInWishlist(product.id);

  const addVariantToBag = (chosenVariant?: ProductCardVariant) => {
    if (isOutOfStock) return;
    const v = chosenVariant || quickVariant;
    addToCart(
      {
        id: product.id,
        variantId: v?.id || product.id,
        name: product.name,
        price: product.price,
        mrp: product.mrp,
        size: v?.size || 'M',
        color: v?.color || uniqueColors[0] || 'Jet Black',
        image: primaryImage,
        sku: v?.sku || '',
        isPreOrder,
        preOrderDate: product.pre_order_date,
      },
      1
    );
    openCart();
  };

  const handleQuickAdd = (e: React.MouseEvent, chosenVariant?: ProductCardVariant) => {
    e.preventDefault();
    e.stopPropagation();
    addVariantToBag(chosenVariant);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      router.push('/auth?redirect=shop');
      return;
    }
    toggleWishlist(product.id);
  };

  if (variant === 'compact') {
    return (
      <Link href={href} className="group flex flex-col min-w-0">
        <div
          className={`aspect-[4/5] relative overflow-hidden rounded-lg border border-vortx-gray-light ${
            studioPng ? 'bg-[#151518]' : 'bg-vortx-gray-dark'
          }`}
        >
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, 33vw"
            className={`${
              studioPng ? 'object-contain p-3' : 'object-cover object-top'
            } transition-transform duration-500 ease-out group-hover:scale-[1.03]`}
          />
        </div>
        <div className="pt-3 space-y-1">
          <h3 className="font-sans text-xs sm:text-sm font-bold text-vortx-white uppercase tracking-wide truncate group-hover:underline underline-offset-4">
            {product.name}
          </h3>
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="font-semibold text-vortx-white">{formatPrice(product.price)}</span>
            {product.mrp && product.mrp > product.price && (
              <span className="text-vortx-gray line-through text-2xs">
                {formatPrice(product.mrp)}
              </span>
            )}
          </div>
        </div>
      </Link>
    );
  }

  const statusBadge = isOutOfStock
    ? { text: 'SOLD OUT', tone: 'signal' as const }
    : isPreOrder
      ? { text: 'PRE-ORDER', tone: 'outline' as const }
      : product.badge
        ? { text: product.badge, tone: 'solid' as const }
        : totalStock > 0 && totalStock < 10
          ? { text: `ONLY ${totalStock} LEFT`, tone: 'outline' as const }
          : null;

  const subtitleLabel = [product.category?.replace('-', ' '), product.gender]
    .filter(Boolean)
    .join(' · ') || 'Performance';

  return (
    <article className="group relative flex flex-col min-w-0">
      {/* 4:5 Full-Bleed Athletic Image Frame */}
      <div
        className={`relative aspect-[4/5] overflow-hidden rounded-lg border border-vortx-gray-light ${
          studioPng ? 'bg-[#151518]' : 'bg-vortx-gray-dark'
        }`}
      >
        <Link href={href} className="absolute inset-0 block" aria-label={product.name}>
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`${
              studioPng ? 'object-contain p-3 sm:p-5' : 'object-cover object-top'
            } transition-all duration-500 ease-out ${
              secondaryImage ? 'group-hover:opacity-0' : 'group-hover:scale-[1.03]'
            }`}
          />
          {secondaryImage && (
            <Image
              src={secondaryImage}
              alt={`${product.name} alternate view`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover object-top opacity-0 transition-all duration-500 ease-out group-hover:opacity-100 group-hover:scale-[1.03]"
            />
          )}
        </Link>

        {/* Top-left Status Badge */}
        {statusBadge && (
          <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-10 pointer-events-none">
            <Badge tone={statusBadge.tone}>{statusBadge.text}</Badge>
          </div>
        )}

        {/* Top-right Wishlist Action */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={
            wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`
          }
          title={wishlisted ? 'Saved to wishlist' : 'Save to wishlist'}
          className={`absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-10 w-8 h-8 rounded-md flex items-center justify-center backdrop-blur-xs border transition-all duration-200 ${
            wishlisted
              ? 'bg-vortx-red border-vortx-red text-white'
              : 'bg-[#09090b]/65 border-white/15 text-white hover:bg-white hover:text-[#09090b]'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Mobile Quick Add (+) — adds & immediately opens Cart Drawer */}
        {!isOutOfStock && (
          <button
            type="button"
            onClick={(e) => handleQuickAdd(e)}
            aria-label={isPreOrder ? `Pre-order ${product.name}` : `Quick add ${product.name}`}
            className="sm:hidden absolute bottom-2.5 right-2.5 z-10 w-8 h-8 rounded-md bg-vortx-white text-vortx-black flex items-center justify-center shadow-md active:scale-95 transition"
          >
            <Plus className="w-4 h-4 stroke-[2.25]" />
          </button>
        )}

        {/* Desktop Fuaark-Inspired Instant Hover Size Picker / Quick Add */}
        {!isOutOfStock && (
          <div className="hidden sm:block absolute bottom-2.5 inset-x-2.5 z-10 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100 transition-all duration-200">
            <div className="rounded-md bg-[#09090b]/92 backdrop-blur-md border border-white/15 p-2 space-y-1.5 shadow-lg">
              <div className="flex items-center justify-between px-1">
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/75 flex items-center gap-1">
                  <ShoppingBag className="w-3 h-3" />
                  {isPreOrder ? 'Quick Pre-Order' : 'Quick Add'}
                </span>
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/50">
                  Select Size
                </span>
              </div>
              {uniqueSizes.length > 0 ? (
                <div className="grid grid-cols-5 gap-1">
                  {uniqueSizes.slice(0, 5).map(({ size, variant: sizeVar, available }) => (
                    <button
                      key={size}
                      type="button"
                      disabled={!available}
                      onClick={(e) => handleQuickAdd(e, sizeVar)}
                      aria-label={`Add ${product.name} size ${size} to bag`}
                      className="h-7 rounded font-mono text-[10px] font-semibold uppercase tracking-wider bg-white/10 text-white hover:bg-white hover:text-[#09090b] transition disabled:opacity-30 disabled:line-through"
                    >
                      {size}
                    </button>
                  ))}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={(e) => handleQuickAdd(e)}
                  className="w-full h-8 rounded bg-white text-[#09090b] font-sans text-[11px] font-bold uppercase tracking-[0.14em] hover:bg-white/90 transition"
                >
                  Add to Bag
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Crisp Editorial Metadata Below Image */}
      <Link href={href} className="pt-3.5 sm:pt-4 flex-1 flex flex-col justify-between gap-2.5 min-w-0">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-3xs uppercase tracking-[0.14em] text-vortx-gray truncate">
              {subtitleLabel}
            </span>
            {uniqueColors.length > 0 && (
              <div className="flex items-center gap-1.5 flex-shrink-0" aria-label="Available colours">
                {uniqueColors.slice(0, 4).map((color) => (
                  <span
                    key={color}
                    title={color}
                    className="w-2.5 h-2.5 rounded-full border border-vortx-white/30"
                    style={{ backgroundColor: getColorHex(color) }}
                  />
                ))}
              </div>
            )}
          </div>

          <h3 className="font-sans text-xs sm:text-sm font-bold tracking-wide text-vortx-white uppercase leading-snug line-clamp-2 group-hover:underline underline-offset-4">
            {product.name}
          </h3>
        </div>

        {/* High-Contrast Price + Discount Strip */}
        <div className="flex items-center justify-between gap-2 flex-wrap font-mono pt-1">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-bold text-vortx-white">
              {formatPrice(product.price)}
            </span>
            {product.mrp && product.mrp > product.price && (
              <span className="text-2xs text-vortx-gray line-through">
                {formatPrice(product.mrp)}
              </span>
            )}
          </div>
          {product.discount_percent ? (
            <span className="px-1.5 py-0.5 rounded bg-vortx-red/12 text-vortx-red font-mono text-[10px] font-bold tracking-wider">
              {product.discount_percent}% OFF
            </span>
          ) : null}
        </div>
      </Link>
    </article>
  );
}
