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

export interface CatalogProduct extends ProductCardProduct {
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
  const itemClass = (active: boolean) =>
    `block w-full text-sm text-left transition-colors py-2 px-3 rounded-md ${
      active
        ? 'bg-muted text-ink font-medium'
        : 'text-ink-secondary hover:text-ink hover:bg-muted/50'
    }`;

  return (
    <div className="catalog-filters">
      <div className="catalog-filter-group">
        <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-ink mb-2.5 px-3">
          Availability
        </h3>
        <div className="space-y-0.5">
          {[
            { label: 'All Gear', value: 'all' as const },
            { label: 'In Stock', value: 'instock' as const },
            { label: 'Pre-Order', value: 'preorder' as const },
          ].map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => onSelectAvailability(item.value)}
              className={itemClass(availability === item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="catalog-filter-group">
        <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-ink mb-2.5 px-3">
          Category
        </h3>
        <div className="space-y-0.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => onSelectCategory(cat.value)}
              className={itemClass(selectedCategory === cat.value)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="catalog-filter-group">
        <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-ink mb-2.5 px-3">
          Fit
        </h3>
        <div className="space-y-0.5">
          {GENDERS.map((g) => (
            <button
              key={g.value}
              type="button"
              onClick={() => onSelectGender(g.value)}
              className={itemClass(selectedGender === g.value)}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      <div className="catalog-filter-group">
        <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-ink mb-2.5 px-3">
          Collection
        </h3>
        <div className="space-y-0.5">
          {[
            { label: 'All Collections', value: 'all' as const },
            { label: 'New Arrivals', value: 'new' as const },
            { label: 'Best Sellers', value: 'best' as const },
          ].map((col) => (
            <button
              key={col.value}
              type="button"
              onClick={() => onSelectCollection(col.value)}
              className={itemClass(collectionFilter === col.value)}
            >
              {col.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function ShopContent({ initialProducts }: { initialProducts: CatalogProduct[] }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const initialCategory = searchParams.get('category') || 'all';
  const initialGender = searchParams.get('gender') || 'all';
  const initialFilter = searchParams.get('filter') || '';
  const shouldFocusSearch = searchParams.get('focus') === 'search';

  const [products, setProducts] = useState<CatalogProduct[]>(initialProducts);
  const [loading, setLoading] = useState(initialProducts.length === 0);
  const [loadError, setLoadError] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedGender, setSelectedGender] = useState(initialGender);
  const [availability, setAvailability] = useState<AvailabilityFilter>(
    initialFilter === 'preorder' ? 'preorder' : 'all'
  );
  const [collectionFilter, setCollectionFilter] = useState<CollectionFilter>(
    initialFilter === 'new' ? 'new' : initialFilter === 'best' ? 'best' : 'all'
  );
  const [sortBy, setSortBy] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const searchKey = `${initialCategory}|${initialGender}|${initialFilter}`;
  const [prevSearchKey, setPrevSearchKey] = useState(searchKey);

  if (searchKey !== prevSearchKey) {
    setPrevSearchKey(searchKey);
    setSelectedCategory(initialCategory);
    setSelectedGender(initialGender);
    setAvailability(initialFilter === 'preorder' ? 'preorder' : 'all');
    setCollectionFilter(
      initialFilter === 'new' ? 'new' : initialFilter === 'best' ? 'best' : 'all'
    );
  }

  useEffect(() => {
    if (shouldFocusSearch) {
      searchInputRef.current?.focus();
    }
  }, [shouldFocusSearch]);

  useEffect(() => {
    if (initialProducts.length > 0) return;

    let active = true;
    const loadCatalog = async () => {
      setLoading(true);
      setLoadError(false);
      try {
        const prods = await fetchSupabaseProducts();
        if (active) setProducts(prods || []);
      } catch {
        if (active) setLoadError(true);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadCatalog();
    return () => {
      active = false;
    };
  }, [initialProducts.length]);

  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        const matchesCat = selectedCategory === 'all' || p.category === selectedCategory;
        const matchesGender =
          selectedGender === 'all' || p.gender === selectedGender || p.gender === 'unisex';
        const matchesAvail =
          availability === 'all'
            ? true
            : availability === 'preorder'
              ? Boolean(p.pre_order_available)
              : p.is_in_stock !== false &&
                (p.variants?.some((v) => v.stock > 0) ?? true);

        const badgeUpper = (p.badge || '').toUpperCase();
        const matchesCollection =
          collectionFilter === 'all'
            ? true
            : collectionFilter === 'new'
              ? badgeUpper.includes('NEW') || badgeUpper.includes('DROP') || !p.badge
              : badgeUpper.includes('BEST') ||
                badgeUpper.includes('TOP') ||
                (p.discount_percent ?? 0) > 0;

        const q = searchQuery.trim().toLowerCase();
        const matchesSearch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q) ||
          (p.category || '').toLowerCase().includes(q);

        return (
          matchesCat &&
          matchesGender &&
          matchesAvail &&
          matchesCollection &&
          matchesSearch
        );
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        return 0;
      });
  }, [
    products,
    selectedCategory,
    selectedGender,
    availability,
    collectionFilter,
    searchQuery,
    sortBy,
  ]);

  const resetAllFilters = () => {
    setSelectedCategory('all');
    setSelectedGender('all');
    setAvailability('all');
    setCollectionFilter('all');
    setSearchQuery('');
    router.replace('/shop', { scroll: false });
  };

  const activeFilters: { key: string; label: string; onClear: () => void }[] = [];
  if (selectedCategory !== 'all') {
    const label =
      CATEGORIES.find((c) => c.value === selectedCategory)?.label || selectedCategory;
    activeFilters.push({
      key: 'category',
      label,
      onClear: () => setSelectedCategory('all'),
    });
  }
  if (selectedGender !== 'all') {
    activeFilters.push({
      key: 'gender',
      label: selectedGender.charAt(0).toUpperCase() + selectedGender.slice(1),
      onClear: () => setSelectedGender('all'),
    });
  }
  if (availability !== 'all') {
    activeFilters.push({
      key: 'availability',
      label: availability === 'preorder' ? 'Pre-Order' : 'In Stock',
      onClear: () => setAvailability('all'),
    });
  }
  if (collectionFilter !== 'all') {
    activeFilters.push({
      key: 'collection',
      label: collectionFilter === 'new' ? 'New Arrivals' : 'Best Sellers',
      onClear: () => setCollectionFilter('all'),
    });
  }
  if (searchQuery.trim()) {
    activeFilters.push({
      key: 'search',
      label: `"${searchQuery.trim()}"`,
      onClear: () => setSearchQuery(''),
    });
  }

  const pageTitle =
    collectionFilter === 'new'
      ? 'New Arrivals'
      : collectionFilter === 'best'
        ? 'Collections'
        : availability === 'preorder'
          ? 'Pre-Orders'
          : selectedCategory !== 'all'
            ? CATEGORIES.find((c) => c.value === selectedCategory)?.label || 'Shop'
            : selectedGender !== 'all'
              ? `${selectedGender.charAt(0).toUpperCase() + selectedGender.slice(1)}`
              : 'Shop All';

  return (
    <div className="bg-canvas min-h-screen text-ink pb-20">
      {/* Calm Page Header */}
      <section className="border-b border-hairline bg-surface">
        <div className="vortx-container py-10 sm:py-14 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-ink">
              {pageTitle}
            </h1>
            <p className="text-sm text-ink-secondary">
              Performance activewear engineered for strength, conditioning, and daily wear.
            </p>
          </div>

          <p className="text-sm text-ink-secondary tabular-nums">
            {loading
              ? 'Loading products…'
              : `${filteredProducts.length} ${
                  filteredProducts.length === 1 ? 'product' : 'products'
                }`}
          </p>
        </div>
      </section>

      <div className="vortx-container pt-8 sm:pt-10">
        {/* Search & Sort Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-6 border-b border-hairline">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-ink-secondary absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tees, joggers, tanks, shorts…"
              aria-label="Search products"
              className="w-full h-10 pl-10 pr-9 rounded-lg bg-surface border border-hairline text-sm text-ink focus:outline-none focus:border-ink/45 placeholder:text-ink-secondary/70 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ink-secondary hover:text-ink"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden flex-1 sm:flex-none h-10 px-4 rounded-lg border border-hairline bg-surface text-sm font-medium text-ink flex items-center justify-center gap-2 hover:border-ink/35 transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters{activeFilters.length > 0 ? ` (${activeFilters.length})` : ''}</span>
            </button>

            <div className="relative flex-1 sm:flex-none">
              <ArrowUpDown className="w-3.5 h-3.5 text-ink-secondary absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
                className="w-full sm:w-auto h-10 pl-8 pr-7 rounded-lg bg-surface border border-hairline text-xs sm:text-sm text-ink focus:outline-none focus:border-ink/45 cursor-pointer"
              >
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeFilters.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-5">
            {activeFilters.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.onClear}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-surface border border-hairline hover:border-ink/35 text-xs font-medium text-ink transition-colors"
              >
                <span>{chip.label}</span>
                <X className="w-3 h-3 text-ink-secondary" />
              </button>
            ))}
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-xs font-medium text-ink-secondary hover:text-ink underline underline-offset-4 ml-1"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Sidebar + Grid */}
        <div className="flex gap-10 lg:gap-12 pt-8">
          <aside className="hidden lg:block w-52 flex-shrink-0">
            <div className="sticky top-24">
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

          <div className="flex-1 min-w-0">
            {loading ? (
              <ProductGridSkeleton count={6} />
            ) : loadError ? (
              <EmptyState
                title="Unable to load catalog"
                description="There was a connection issue fetching products. Please refresh and try again."
                action={{ label: 'Retry', onClick: () => window.location.reload() }}
              />
            ) : filteredProducts.length === 0 ? (
              <EmptyState
                title="No matching products"
                description="Try clearing a filter or broadening your search query."
                action={{ label: 'Reset Filters', onClick: resetAllFilters }}
              />
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
                {filteredProducts.map((product, idx) => (
                  <ProductCard key={product.id} product={product} priority={idx < 3} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <Drawer
        open={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
        side="left"
        widthClassName="w-80 max-w-[85vw]"
        ariaLabel="Filter products"
      >
        <div className="px-6 py-5 border-b border-hairline flex items-center justify-between bg-surface">
          <span className="text-base font-semibold text-ink">Filters</span>
          <button
            type="button"
            onClick={() => setIsMobileFilterOpen(false)}
            aria-label="Close filters"
            className="p-1.5 rounded-md text-ink-secondary hover:text-ink hover:bg-muted transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6 bg-surface">
          <FilterSidebar
            availability={availability}
            selectedCategory={selectedCategory}
            selectedGender={selectedGender}
            collectionFilter={collectionFilter}
            onSelectAvailability={(v) => {
              setAvailability(v);
              setIsMobileFilterOpen(false);
            }}
            onSelectCategory={(v) => {
              setSelectedCategory(v);
              setIsMobileFilterOpen(false);
            }}
            onSelectGender={(v) => {
              setSelectedGender(v);
              setIsMobileFilterOpen(false);
            }}
            onSelectCollection={(v) => {
              setCollectionFilter(v);
              setIsMobileFilterOpen(false);
            }}
          />
        </div>

        <div className="p-5 border-t border-hairline bg-canvas flex gap-2.5">
          <Button
            variant="secondary"
            size="md"
            fullWidth
            onClick={() => {
              resetAllFilters();
              setIsMobileFilterOpen(false);
            }}
          >
            Reset
          </Button>
          <Button
            variant="primary"
            size="md"
            fullWidth
            onClick={() => setIsMobileFilterOpen(false)}
          >
            Show {filteredProducts.length}
          </Button>
        </div>
      </Drawer>
    </div>
  );
}

export default function ShopClient({
  initialProducts,
}: {
  initialProducts: CatalogProduct[];
}) {
  return (
    <Suspense
      fallback={
        <div className="bg-canvas min-h-screen py-14">
          <div className="vortx-container">
            <ProductGridSkeleton count={6} />
          </div>
        </div>
      }
    >
      <ShopContent initialProducts={initialProducts} />
    </Suspense>
  );
}
