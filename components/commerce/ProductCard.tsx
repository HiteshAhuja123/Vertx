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
  const { addToCart, user, toggleWishlist, isInWishlist } = useStore();

  const isPreOrder = !!product.pre_order_available;
  const totalStock = product.variants?.reduce((acc, v) => acc + v.stock, 0) ?? 0;
  const isOutOfStock = !isPreOrder && totalStock === 0;

  const quickVariant =
    product.variants?.find((v) => v.stock > 0) || product.variants?.[0];

  const uniqueColors = Array.from(
    new Set(product.variants?.map((v) => v.color).filter(Boolean) || [])
  );

  const primaryImage = product.images?.[0] || '/images/site/hero.jpg';
  const secondaryImage = getSecondaryProductImage(product.images);
  const studioPng = isStudioSpecPng(primaryImage);
  const href = `/product/${product.slug}`;
  const wishlisted = isInWishlist(product.id);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;

    addToCart(
      {
        id: product.id,
        variantId: quickVariant?.id || product.id,
        name: product.name,
        price: product.price,
        mrp: product.mrp,
        size: quickVariant?.size || 'M',
        color: quickVariant?.color || 'Jet Black',
        image: primaryImage,
        sku: quickVariant?.sku || '',
        isPreOrder,
        preOrderDate: product.pre_order_date,
      },
      1
    );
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
      <Link
        href={href}
        className="group flex flex-col bg-vortx-dark/60 border border-vortx-white/10 hover:border-vortx-white/30 transition-colors duration-200 overflow-hidden"
      >
        <div
          className={`aspect-[4/5] relative overflow-hidden ${studioPng ? 'bg-[#141417]' : 'bg-vortx-gray-dark'
            }`}
        >
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, 33vw"
            className={`${studioPng ? 'object-contain p-3' : 'object-cover object-top'
              } transition-transform duration-500 ease-out group-hover:scale-[1.03]`}
          />
        </div>
        <div className="p-3 sm:p-4 space-y-1">
          <h3 className="font-sans text-xs sm:text-sm font-semibold text-vortx-white uppercase tracking-wide truncate group-hover:underline underline-offset-4">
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

  return (
    <article className="group relative flex flex-col bg-vortx-dark/40 border border-vortx-white/10 hover:border-vortx-white/25 transition-colors duration-300 min-w-0">
      {/* 4:5 Full-Colour Editorial Frame */}
      <div
        className={`relative aspect-[4/5] overflow-hidden ${studioPng ? 'bg-[#141417]' : 'bg-vortx-gray-dark'
          }`}
      >
        <Link href={href} className="absolute inset-0 block" aria-label={product.name}>
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`${studioPng ? 'object-contain p-3 sm:p-4' : 'object-cover object-top'
              } transition-all duration-500 ease-out ${secondaryImage ? 'group-hover:opacity-0' : 'group-hover:scale-[1.03]'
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
          <div className="absolute top-2 left-2 sm:top-3.5 sm:left-3.5 z-10 pointer-events-none">
            <Badge tone={statusBadge.tone}>{statusBadge.text}</Badge>
          </div>
        )}

        {/* Top-right Wishlist Action */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          title={wishlisted ? 'Saved to wishlist' : 'Save to wishlist'}
          className={`absolute top-2 right-2 sm:top-3.5 sm:right-3.5 z-10 w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center backdrop-blur-xs border transition-all duration-200 ${wishlisted
            ? 'bg-vortx-red border-vortx-red text-white'
            : 'bg-vortx-black/65 border-vortx-white/15 text-white hover:bg-vortx-white hover:text-vortx-black'
            }`}
        >
          <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Mobile unobtrusive floating quick-add button */}
        {!isOutOfStock && (
          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={isPreOrder ? `Pre-order ${product.name}` : `Quick add ${product.name}`}
            className="sm:hidden absolute bottom-2 right-2 z-10 w-8 h-8 bg-vortx-white text-vortx-black flex items-center justify-center shadow-md active:scale-95 transition"
          >
            <Plus className="w-4 h-4 stroke-[2.25]" />
          </button>
        )}

        {/* Desktop slide-up Quick Add bar */}
        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={isOutOfStock}
          aria-label={
            isOutOfStock
              ? `${product.name} is sold out`
              : isPreOrder
                ? `Pre-order ${product.name}`
                : `Quick add ${product.name} (${quickVariant?.size || 'M'})`
          }
          className="hidden sm:flex absolute bottom-0 inset-x-0 z-10 h-11 bg-vortx-white text-vortx-black font-sans text-2xs font-bold tracking-[0.16em] uppercase items-center justify-center gap-2 translate-y-full group-hover:translate-y-0 focus-visible:translate-y-0 transition-transform duration-300 ease-out disabled:bg-vortx-gray-dark disabled:text-vortx-gray"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>
            {isOutOfStock
              ? 'Sold Out'
              : isPreOrder
                ? 'Pre-Order'
                : `Quick Add · ${quickVariant?.size || 'M'}`}
          </span>
        </button>
      </div>

      {/* Product Metadata */}
      <Link
        href={href}
        className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-2.5 bg-vortx-black/90 border-t border-vortx-white/10 min-w-0"
      >
        <div className="space-y-1 min-w-0">
          <div className="flex items-center justify-between gap-1.5">
            <span className="font-mono text-3xs uppercase tracking-[0.14em] text-vortx-gray truncate">
              {[product.category?.replace('-', ' '), product.gender]
                .filter(Boolean)
                .join(' · ') || 'Performance'}
            </span>
            {uniqueColors.length > 0 && (
              <div className="flex items-center gap-1 flex-shrink-0" aria-label="Available colours">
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

          <h3 className="font-sans text-xs sm:text-sm font-semibold tracking-wide text-vortx-white uppercase leading-snug line-clamp-2 group-hover:underline underline-offset-4">
            {product.name}
          </h3>
        </div>

        <div className="flex items-baseline flex-wrap gap-x-1.5 sm:gap-x-2 gap-y-0.5 font-mono">
          <span className="text-xs sm:text-sm font-semibold text-vortx-white">
            {formatPrice(product.price)}
          </span>
          {product.mrp && product.mrp > product.price && (
            <>
              <span className="text-3xs sm:text-2xs text-vortx-gray line-through">
                {formatPrice(product.mrp)}
              </span>
              {product.discount_percent ? (
                <span className="text-3xs sm:text-2xs font-sans font-semibold text-vortx-red">
                  -{product.discount_percent}%
                </span>
              ) : null}
            </>
          )}
        </div>
      </Link>
    </article>
  );
}
