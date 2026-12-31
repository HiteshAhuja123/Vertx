'use client';

import React, { useState, useEffect, useRef, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { SlidersHorizontal, Search, X, ArrowUpDown } from 'lucide-react';
import { fetchSupabaseProducts } from '@/lib/supabase';
import { ProductCard, type ProductCardProduct } from '@/components/commerce/ProductCard';
import { ProductGridSkeleton } from '@/components/ProductSkeleton';
import { Drawer } from '@/components/ui/Drawer';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';

type AvailabilityFilter = 'all' | 'instock' | 'preorder';
type CollectionFilter = 'all' | 'new' | 'best';

interface CatalogProduct extends ProductCardProduct {
  description?: string;
  is_in_stock?: boolean;
  created_at?: string;
}

const CATEGORIES = [
  { label: 'All Silhouettes', value: 'all' },
  { label: 'Tops', value: 'tops' },
  { label: 'Bottoms', value: 'bottoms' },
  { label: 'Cut Sleeves', value: 'cut-sleeves' },
];

const GENDERS = [
  { label: 'All', value: 'all' },
  { label: 'Men', value: 'men' },
  { label: 'Women', value: 'women' },
  { label: 'Unisex', value: 'unisex' },
];

interface FilterSidebarProps {
  availability: AvailabilityFilter;
  selectedCategory: string;
  selectedGender: string;
  collectionFilter: CollectionFilter;
  onSelectAvailability: (val: AvailabilityFilter) => void;
  onSelectCategory: (val: string) => void;
  onSelectGender: (val: string) => void;
  onSelectCollection: (val: CollectionFilter) => void;
}

function FilterSidebar({
  availability,
  selectedCategory,
  selectedGender,
  collectionFilter,
  onSelectAvailability,
  onSelectCategory,
  onSelectGender,
  onSelectCollection,
}: FilterSidebarProps) {
  return (
    <div className="catalog-filters">
      <div className="catalog-filter-group">
        <h3 className="font-mono text-2xs font-semibold tracking-[0.2em] text-vortx-white mb-3.5 uppercase">
          Availability
        </h3>
        <div className="space-y-1">
          {[
            { label: 'All Gear', value: 'all' as const },
            { label: 'In Stock', value: 'instock' as const },
            { label: 'Pre-Order', value: 'preorder' as const },
          ].map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => onSelectAvailability(item.value)}
              className={`block w-full text-xs font-medium tracking-wider text-left transition py-2.5 pl-3 border-l-2 uppercase ${
                availability === item.value
                  ? 'text-vortx-white font-semibold border-vortx-red bg-vortx-white/5'
                  : 'text-vortx-gray hover:text-vortx-white border-transparent hover:bg-vortx-white/[0.03]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="catalog-filter-group">
        <h3 className="font-mono text-2xs font-semibold tracking-[0.2em] text-vortx-white mb-3.5 uppercase">
          Category
        </h3>
        <div className="space-y-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => onSelectCategory(cat.value)}
              className={`block w-full text-xs font-medium tracking-wider text-left transition py-2.5 pl-3 border-l-2 uppercase ${
                selectedCategory === cat.value
                  ? 'text-vortx-white font-semibold border-vortx-red bg-vortx-white/5'
                  : 'text-vortx-gray hover:text-vortx-white border-transparent hover:bg-vortx-white/[0.03]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="catalog-filter-group">
        <h3 className="font-mono text-2xs font-semibold tracking-[0.2em] text-vortx-white mb-3.5 uppercase">
          Fit / Gender
        </h3>
        <div className="space-y-1">
          {GENDERS.map((gen) => (
            <button
              key={gen.value}
              type="button"
              onClick={() => onSelectGender(gen.value)}
              className={`block w-full text-xs font-medium tracking-wider text-left transition py-2.5 pl-3 border-l-2 uppercase ${
                selectedGender === gen.value
                  ? 'text-vortx-white font-semibold border-vortx-red bg-vortx-white/5'
                  : 'text-vortx-gray hover:text-vortx-white border-transparent hover:bg-vortx-white/[0.03]'
              }`}
            >
              {gen.label}
            </button>
          ))}
        </div>
      </div>

      <div className="catalog-filter-group">
        <h3 className="font-mono text-2xs font-semibold tracking-[0.2em] text-vortx-white mb-3.5 uppercase">
          Collection
        </h3>
        <div className="space-y-1">
          {[
            { label: 'All Releases', value: 'all' as const },
            { label: 'New Drop', value: 'new' as const },
            { label: 'Best Sellers', value: 'best' as const },
          ].map((col) => (
            <button
              key={col.value}
              type="button"
              onClick={() => onSelectCollection(col.value)}
              className={`block w-full text-xs font-medium tracking-wider text-left transition py-2.5 pl-3 border-l-2 uppercase ${
                collectionFilter === col.value
                  ? 'text-vortx-white font-semibold border-vortx-red bg-vortx-white/5'
                  : 'text-vortx-gray hover:text-vortx-white border-transparent hover:bg-vortx-white/[0.03]'
              }`}
            >
              {col.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function parseFilterStateFromParams(params: URLSearchParams) {
  const gender = params.get('gender') || 'all';
  const category = params.get('category') || 'all';
  const filter = params.get('filter');

  let availability: AvailabilityFilter = 'all';
  let collectionFilter: CollectionFilter = 'all';
  let sortBy = 'featured';

  if (filter === 'preorder') {
    availability = 'preorder';
  } else if (filter === 'instock') {
    availability = 'instock';
  } else if (filter === 'new') {
    collectionFilter = 'new';
    sortBy = 'newest';
  } else if (filter === 'best') {
    collectionFilter = 'best';
  }

  return { gender, category, availability, collectionFilter, sortBy };
}

function ShopContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const queryKey = searchParams.toString();

  const initialParsed = parseFilterStateFromParams(searchParams);

  const [dbProducts, setDbProducts] = useState<CatalogProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [prevQueryKey, setPrevQueryKey] = useState(queryKey);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialParsed.category);
  const [selectedGender, setSelectedGender] = useState(initialParsed.gender);
  const [availability, setAvailability] = useState<AvailabilityFilter>(initialParsed.availability);
  const [collectionFilter, setCollectionFilter] = useState<CollectionFilter>(
    initialParsed.collectionFilter
  );
  const [sortBy, setSortBy] = useState(initialParsed.sortBy);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  if (queryKey !== prevQueryKey) {
    setPrevQueryKey(queryKey);
    const parsed = parseFilterStateFromParams(searchParams);
    setSelectedGender(parsed.gender);
    setSelectedCategory(parsed.category);
    setAvailability(parsed.availability);
    setCollectionFilter(parsed.collectionFilter);
    setSortBy(parsed.sortBy);
  }

  useEffect(() => {
    const loadProducts = async () => {
      setIsLoading(true);
      setLoadError(false);
      try {
        const prods = await fetchSupabaseProducts();
        setDbProducts(Array.isArray(prods) ? prods : []);
      } catch {
        setLoadError(true);
      } finally {
        setIsLoading(false);
      }
    };
    loadProducts();
  }, []);

  useEffect(() => {
    if (searchParams.get('focus') === 'search') {
      const id = setTimeout(() => searchInputRef.current?.focus(), 100);
      return () => clearTimeout(id);
    }
  }, [searchParams]);

  const filteredProducts = useMemo(() => {
    let result = [...dbProducts];

    if (availability === 'preorder') {
      result = result.filter((p) => p.pre_order_available);
    } else if (availability === 'instock') {
      result = result.filter((p) => {
        const stock = p.variants?.reduce((sum, v) => sum + v.stock, 0) ?? 0;
        return p.is_in_stock !== false && stock > 0;
      });
    }

    if (collectionFilter === 'new') {
      const newTagged = result.filter((p) => p.badge?.toUpperCase().includes('NEW'));
      if (newTagged.length > 0) result = newTagged;
    } else if (collectionFilter === 'best') {
      const bestTagged = result.filter((p) => p.badge?.toUpperCase().includes('BEST'));
      if (bestTagged.length > 0) result = bestTagged;
    }

    if (selectedCategory !== 'all') {
      result = result.filter((p) => p.category === selectedCategory);
    }

    if (selectedGender !== 'all') {
      result = result.filter(
        (p) => p.gender === selectedGender || p.gender === 'unisex'
      );
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q) ||
          (p.category || '').toLowerCase().includes(q)
      );
    }

    if (sortBy === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'newest') {
      result.sort(
        (a, b) =>
          new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
      );
    }

    return result;
  }, [
    dbProducts,
    availability,
    collectionFilter,
    selectedCategory,
    selectedGender,
    searchQuery,
    sortBy,
  ]);

  const resetAllFilters = () => {
    setSelectedCategory('all');
    setSelectedGender('all');
    setAvailability('all');
    setCollectionFilter('all');
    setSearchQuery('');
    setSortBy('featured');
    router.replace('/shop', { scroll: false });
  };

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedGender !== 'all' ||
    availability !== 'all' ||
    collectionFilter !== 'all' ||
    searchQuery.trim().length > 0;

  const pageTitle =
    availability === 'preorder'
      ? 'Pre-Order Drop'
      : collectionFilter === 'new'
      ? 'New Drop'
      : collectionFilter === 'best'
      ? 'Best Sellers'
      : selectedCategory !== 'all'
      ? CATEGORIES.find((c) => c.value === selectedCategory)?.label || 'Collection'
      : selectedGender !== 'all'
      ? `${selectedGender} Collection`
      : 'All Performance Gear';

  return (
    <div className="bg-vortx-black min-h-screen text-vortx-white pb-20">
      <section className="border-b border-vortx-white/10 bg-vortx-dark/40 py-10 sm:py-16">
        <div className="vortx-container flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-2">
            <p className="font-mono text-2xs font-medium tracking-[0.22em] text-vortx-gray uppercase">
              VORTX Performance Catalog
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-vortx-white uppercase leading-none">
              {pageTitle}
            </h1>
          </div>
          {!isLoading && (
            <p className="font-mono text-xs text-vortx-gray uppercase tracking-widest">
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'Product' : 'Products'}
            </p>
          )}
        </div>
      </section>

      <div className="vortx-container pt-6 sm:pt-10">
        <div className="flex flex-col sm:flex-row gap-3 pb-6 mb-8 border-b border-vortx-white/10">
          <div className="relative flex-1 flex items-center">
            <Search className="absolute left-3.5 w-4 h-4 text-vortx-gray pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search oversized tees, joggers, tanks, shorts..."
              aria-label="Search products"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-11 bg-vortx-dark border border-vortx-white/15 pl-10 pr-10 text-xs sm:text-sm text-vortx-white focus:outline-none focus:border-vortx-white placeholder:text-vortx-gray/60"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3 text-vortx-gray hover:text-vortx-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="relative flex-1 sm:flex-none sm:w-52 min-w-0">
              <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-vortx-gray pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
                className="w-full h-11 bg-vortx-dark border border-vortx-white/15 pl-9 pr-3 text-xs font-mono uppercase tracking-wider text-vortx-white focus:outline-none focus:border-vortx-white"
              >
                <option value="featured">Sort: Featured</option>
                <option value="newest">Sort: Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>

            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => setIsMobileFiltersOpen(true)}
              className="lg:hidden flex-shrink-0 px-4"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
            </Button>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 mb-8">
            <span className="font-mono text-3xs uppercase tracking-widest text-vortx-gray mr-1">
              Active:
            </span>
            {availability !== 'all' && (
              <button
                type="button"
                onClick={() => setAvailability('all')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-vortx-white/10 border border-vortx-white/15 font-mono text-3xs uppercase tracking-wider text-vortx-white hover:border-vortx-white"
              >
                {availability}
                <X className="w-3 h-3" />
              </button>
            )}
            {selectedCategory !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-vortx-white/10 border border-vortx-white/15 font-mono text-3xs uppercase tracking-wider text-vortx-white hover:border-vortx-white"
              >
                {selectedCategory.replace('-', ' ')}
                <X className="w-3 h-3" />
              </button>
            )}
            {selectedGender !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedGender('all')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-vortx-white/10 border border-vortx-white/15 font-mono text-3xs uppercase tracking-wider text-vortx-white hover:border-vortx-white"
              >
                {selectedGender}
                <X className="w-3 h-3" />
              </button>
            )}
            {collectionFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setCollectionFilter('all')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-vortx-white/10 border border-vortx-white/15 font-mono text-3xs uppercase tracking-wider text-vortx-white hover:border-vortx-white"
              >
                {collectionFilter === 'new' ? 'New Drop' : 'Best Sellers'}
                <X className="w-3 h-3" />
              </button>
            )}
            {searchQuery.trim() && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-vortx-white/10 border border-vortx-white/15 font-mono text-3xs uppercase tracking-wider text-vortx-white hover:border-vortx-white"
              >
                &ldquo;{searchQuery.trim()}&rdquo;
                <X className="w-3 h-3" />
              </button>
            )}
            <button
              type="button"
              onClick={resetAllFilters}
              className="ml-2 text-2xs font-mono uppercase tracking-wider text-vortx-gray hover:text-vortx-white underline underline-offset-4"
            >
              Clear All
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-12">
          <aside className="hidden lg:block lg:col-span-3 xl:col-span-2 border-r border-vortx-white/10 pr-8">
            <div className="sticky top-28">
              <FilterSidebar
                availability={availability}
                selectedCategory={selectedCategory}
                selectedGender={selectedGender}
                collectionFilter={collectionFilter}
                onSelectAvailability={setAvailability}
                onSelectCategory={setSelectedCategory}
                onSelectGender={setSelectedGender}
                onSelectCollection={setCollectionFilter}
              />
            </div>
          </aside>

          <div className="lg:col-span-9 xl:col-span-10">
            {isLoading ? (
              <ProductGridSkeleton count={6} columns={3} />
            ) : loadError ? (
              <EmptyState
                title="Catalog Temporarily Unavailable"
                description="We encountered an error loading products. Please try refreshing the page."
                action={{ label: 'Reload Page', onClick: () => window.location.reload() }}
              />
            ) : filteredProducts.length === 0 ? (
              <EmptyState
                title="No Matching Gear Found"
                description={
                  availability === 'preorder'
                    ? 'There are currently no pre-order items active. Switch back to All Gear to shop in-stock performance essentials.'
                    : 'Try clearing a filter or adjusting your search query.'
                }
                action={{ label: 'Reset All Filters', onClick: resetAllFilters }}
              />
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
                {filteredProducts.map((prod, idx) => (
                  <ProductCard key={prod.id} product={prod} priority={idx < 3} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Drawer
        open={isMobileFiltersOpen}
        onClose={() => setIsMobileFiltersOpen(false)}
        ariaLabel="Filter products"
        widthClassName="w-80 max-w-[85vw]"
      >
        <div className="px-6 py-5 border-b border-vortx-white/10 bg-vortx-black flex items-center justify-between">
          <span className="font-display text-sm font-extrabold tracking-widest uppercase text-vortx-white">
            Filter Gear
          </span>
          <button
            type="button"
            onClick={() => setIsMobileFiltersOpen(false)}
            aria-label="Close filters"
            className="p-1 text-vortx-gray hover:text-vortx-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          <FilterSidebar
            availability={availability}
            selectedCategory={selectedCategory}
            selectedGender={selectedGender}
            collectionFilter={collectionFilter}
            onSelectAvailability={(v) => {
              setAvailability(v);
              setIsMobileFiltersOpen(false);
            }}
            onSelectCategory={(v) => {
              setSelectedCategory(v);
              setIsMobileFiltersOpen(false);
            }}
            onSelectGender={(v) => {
              setSelectedGender(v);
              setIsMobileFiltersOpen(false);
            }}
            onSelectCollection={(v) => {
              setCollectionFilter(v);
              setIsMobileFiltersOpen(false);
            }}
          />
        </div>

        <div className="p-6 border-t border-vortx-white/10 bg-vortx-black grid grid-cols-2 gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              resetAllFilters();
              setIsMobileFiltersOpen(false);
            }}
          >
            Reset
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => setIsMobileFiltersOpen(false)}
          >
            Show ({filteredProducts.length})
          </Button>
        </div>
      </Drawer>
    </div>
  );
}

export default function Shop() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-vortx-black py-16">
          <div className="vortx-container space-y-8">
            <div className="h-10 w-64 bg-vortx-white/10 animate-shimmer" />
            <ProductGridSkeleton count={6} columns={3} />
          </div>
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
