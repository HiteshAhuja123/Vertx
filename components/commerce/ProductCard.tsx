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
      <Link href={href} className="group flex flex-col min-w-0">
        <div
          className={`aspect-[4/5] relative overflow-hidden rounded-md ${
            studioPng ? 'bg-[#1A1A1D]' : 'bg-muted'
          }`}
        >
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, 33vw"
            className={`${
              studioPng ? 'object-contain p-4' : 'object-cover object-top'
            } transition-transform duration-500 ease-out group-hover:scale-[1.02]`}
          />
        </div>
        <div className="pt-3 space-y-1">
          <h3 className="text-sm font-medium text-ink truncate group-hover:underline underline-offset-4 decoration-ink/30">
            {product.name}
          </h3>
          <div className="flex items-center gap-2 text-sm tabular-nums">
            <span className="font-medium text-ink">{formatPrice(product.price)}</span>
            {product.mrp && product.mrp > product.price && (
              <span className="text-ink-secondary line-through text-xs">
                {formatPrice(product.mrp)}
              </span>
            )}
          </div>
        </div>
      </Link>
    );
  }

  const formatBadgeLabel = (raw?: string) => {
    if (!raw) return '';
    return raw
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const statusBadge = isOutOfStock
    ? { text: 'Sold Out', tone: 'outline' as const }
    : isPreOrder
      ? { text: 'Pre-Order', tone: 'solid' as const }
      : product.badge
        ? { text: formatBadgeLabel(product.badge), tone: 'solid' as const }
        : totalStock > 0 && totalStock < 10
          ? { text: `Only ${totalStock} left`, tone: 'solid' as const }
          : null;

  return (
    <article className="group relative flex flex-col min-w-0">
      {/* Clean 4:5 Product Image Frame */}
      <div
        className={`relative aspect-[4/5] overflow-hidden rounded-md ${
          studioPng ? 'bg-[#1A1A1D]' : 'bg-muted'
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
              studioPng ? 'object-contain p-4 sm:p-6' : 'object-cover object-top'
            } transition-all duration-500 ease-out ${
              secondaryImage ? 'group-hover:opacity-0' : 'group-hover:scale-[1.02]'
            }`}
          />
          {secondaryImage && (
            <Image
              src={secondaryImage}
              alt={`${product.name} alternate view`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover object-top opacity-0 transition-all duration-500 ease-out group-hover:opacity-100 group-hover:scale-[1.02]"
            />
          )}
        </Link>

        {/* Minimal Status Badge */}
        {statusBadge && (
          <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-10 pointer-events-none">
            <Badge tone={statusBadge.tone}>{statusBadge.text}</Badge>
          </div>
        )}

        {/* Quiet Wishlist Button */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={
            wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`
          }
          title={wishlisted ? 'Saved to wishlist' : 'Save to wishlist'}
          className={`absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-10 w-8 h-8 rounded-md flex items-center justify-center transition-all duration-200 ${
            wishlisted
              ? 'bg-accent text-white'
              : 'bg-surface/90 text-ink hover:bg-surface opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 shadow-xs'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Mobile Quick Add */}
        {!isOutOfStock && (
          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={isPreOrder ? `Pre-order ${product.name}` : `Quick add ${product.name}`}
            className="sm:hidden absolute bottom-2.5 right-2.5 z-10 w-8 h-8 rounded-md bg-surface/95 text-ink flex items-center justify-center shadow-xs active:scale-95 transition"
          >
            <Plus className="w-4 h-4 stroke-[2]" />
          </button>
        )}

        {/* Desktop Subtle Hover Quick Add */}
        <div className="hidden sm:block absolute bottom-2.5 inset-x-2.5 z-10 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100 transition-all duration-200">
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
            className="w-full h-9 rounded-md bg-surface/95 hover:bg-surface text-ink text-xs font-medium flex items-center justify-center gap-1.5 shadow-sm transition-colors disabled:opacity-60"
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
      </div>

      {/* Open Editorial Product Metadata */}
      <Link href={href} className="pt-3 flex-1 flex flex-col justify-between gap-1.5 min-w-0">
        <div className="space-y-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm sm:text-[15px] font-medium text-ink leading-snug line-clamp-2 group-hover:underline underline-offset-4 decoration-ink/30">
              {product.name}
            </h3>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5 tabular-nums">
              <span className="text-sm font-medium text-ink">
                {formatPrice(product.price)}
              </span>
              {product.mrp && product.mrp > product.price && (
                <>
                  <span className="text-xs text-ink-secondary line-through">
                    {formatPrice(product.mrp)}
                  </span>
                  {product.discount_percent ? (
                    <span className="text-xs font-medium text-accent">
                      -{product.discount_percent}%
                    </span>
                  ) : null}
                </>
              )}
            </div>

            {uniqueColors.length > 0 && (
              <div className="flex items-center gap-1.5 flex-shrink-0" aria-label="Available colours">
                {uniqueColors.slice(0, 4).map((color) => (
                  <span
                    key={color}
                    title={color}
                    className="w-2.5 h-2.5 rounded-full border border-ink/20"
                    style={{ backgroundColor: getColorHex(color) }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
