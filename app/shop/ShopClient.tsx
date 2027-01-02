'use client';

import React, { useState, useEffect, useRef, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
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
  { label: 'All', value: 'all' },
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

interface FilterPanelProps {
  availability: AvailabilityFilter;
  selectedCategory: string;
  selectedGender: string;
  collectionFilter: CollectionFilter;
  onSelectAvailability: (val: AvailabilityFilter) => void;
  onSelectCategory: (val: string) => void;
  onSelectGender: (val: string) => void;
  onSelectCollection: (val: CollectionFilter) => void;
}

function FilterPanel({
  availability,
  selectedCategory,
  selectedGender,
  collectionFilter,
  onSelectAvailability,
  onSelectCategory,
  onSelectGender,
  onSelectCollection,
}: FilterPanelProps) {
  const btnCls = (active: boolean) =>
    `block w-full text-xs font-semibold tracking-wider text-left transition py-2.5 pl-3 border-l-2 uppercase ${
      active
        ? 'text-vortx-white border-vortx-red bg-vortx-white/6'
        : 'text-vortx-gray hover:text-vortx-white border-transparent hover:bg-vortx-white/[0.03]'
    }`;

  return (
    <div className="catalog-filters">
      <div className="catalog-filter-group">
        <h3 className="font-mono text-2xs font-semibold tracking-[0.2em] text-vortx-white mb-3 uppercase">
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
              className={btnCls(availability === item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="catalog-filter-group">
        <h3 className="font-mono text-2xs font-semibold tracking-[0.2em] text-vortx-white mb-3 uppercase">
          Category
        </h3>
        <div className="space-y-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => onSelectCategory(cat.value)}
              className={btnCls(selectedCategory === cat.value)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="catalog-filter-group">
        <h3 className="font-mono text-2xs font-semibold tracking-[0.2em] text-vortx-white mb-3 uppercase">
          Fit / Gender
        </h3>
        <div className="space-y-1">
          {GENDERS.map((g) => (
            <button
              key={g.value}
              type="button"
              onClick={() => onSelectGender(g.value)}
              className={btnCls(selectedGender === g.value)}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      <div className="catalog-filter-group">
        <h3 className="font-mono text-2xs font-semibold tracking-[0.2em] text-vortx-white mb-3 uppercase">
          Collection
        </h3>
        <div className="space-y-1">
          {[
            { label: 'All Collections', value: 'all' as const },
            { label: 'New Drop', value: 'new' as const },
            { label: 'Best Sellers', value: 'best' as const },
          ].map((col) => (
            <button
              key={col.value}
              type="button"
              onClick={() => onSelectCollection(col.value)}
              className={btnCls(collectionFilter === col.value)}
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
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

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
      label: selectedGender,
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
      label: collectionFilter === 'new' ? 'New Drop' : 'Best Sellers',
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
      ? 'New Drop'
      : collectionFilter === 'best'
        ? 'Best Sellers'
        : availability === 'preorder'
          ? 'Pre-Orders'
          : selectedCategory !== 'all'
            ? CATEGORIES.find((c) => c.value === selectedCategory)?.label || 'Shop All'
            : selectedGender !== 'all'
              ? selectedGender
              : 'Shop All';

  return (
    <div className="bg-vortx-black min-h-screen text-vortx-white pb-20">
      {/* Fuaark-Inspired Centered Collection Header */}
      <section className="border-b border-vortx-gray-light bg-vortx-dark/45 py-10 sm:py-14">
        <div className="vortx-container text-center space-y-2.5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center justify-center gap-2 font-mono text-2xs uppercase tracking-[0.18em] text-vortx-gray"
          >
            <Link href="/" className="hover:text-vortx-white transition">
              Home
            </Link>
            <span>/</span>
            <Link href="/shop" className="hover:text-vortx-white transition">
              Collections
            </Link>
            <span>/</span>
            <span className="text-vortx-white">{pageTitle}</span>
          </nav>

          <h1 className="font-display text-3xl sm:text-5xl font-black uppercase tracking-tight text-vortx-white">
            {pageTitle}
          </h1>
        </div>
      </section>

      <div className="vortx-container pt-7 sm:pt-8 space-y-6">
        {/* Fuaark-Inspired Full-Width Utility Toolbar */}
        <div className="rounded-lg border border-vortx-gray-light bg-vortx-dark px-3.5 py-3 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Left: Count + Quick Category Pills */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="font-mono text-xs font-semibold text-vortx-white uppercase tracking-wider pr-2 border-r border-vortx-gray-light">
              {loading
                ? 'Loading…'
                : `${filteredProducts.length} ${
                    filteredProducts.length === 1 ? 'Result' : 'Results'
                  }`}
            </span>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.value;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setSelectedCategory(cat.value)}
                    className={`relative px-3 py-1.5 rounded-md font-sans text-xs font-bold uppercase tracking-wider transition whitespace-nowrap ${
                      active ? 'text-vortx-black' : 'text-vortx-gray hover:text-vortx-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="vortx-shop-cat-pill"
                        transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                        className="absolute inset-0 rounded-md bg-vortx-white"
                      />
                    )}
                    <span className="relative z-10">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Search + Filter Drawer Button + Sort */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative flex-1 sm:w-56 lg:w-64">
              <Search className="w-3.5 h-3.5 text-vortx-gray absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search gear..."
                aria-label="Search products"
                className="w-full h-9 pl-8 pr-8 rounded-md bg-vortx-black border border-vortx-gray-light text-xs text-vortx-white focus:outline-none focus:border-vortx-white placeholder:text-vortx-gray/60"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-vortx-gray hover:text-vortx-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setIsFilterDrawerOpen(true)}
                className="h-9 px-4 rounded-md bg-vortx-white text-vortx-black font-sans text-xs font-bold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition flex-shrink-0"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filter{activeFilters.length > 0 ? ` (${activeFilters.length})` : ''}</span>
              </button>

              <div className="relative flex-shrink-0">
                <ArrowUpDown className="w-3.5 h-3.5 text-vortx-gray absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort products"
                  className="w-full sm:w-auto h-9 pl-8 pr-6 rounded-md bg-vortx-black border border-vortx-gray-light font-mono text-xs text-vortx-white focus:outline-none focus:border-vortx-white cursor-pointer"
                >
                  <option value="newest">Newest</option>
                  <option value="price-asc">Price: Low–High</option>
                  <option value="price-desc">Price: High–Low</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Active Filter Chips */}
        {activeFilters.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {activeFilters.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.onClear}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-vortx-dark border border-vortx-gray-light hover:border-vortx-white font-mono text-2xs uppercase tracking-wider text-vortx-white transition"
              >
                <span>{chip.label}</span>
                <X className="w-3 h-3 text-vortx-gray" />
              </button>
            ))}
            <button
              type="button"
              onClick={resetAllFilters}
              className="font-mono text-2xs uppercase tracking-wider text-vortx-gray hover:text-vortx-white underline underline-offset-4 ml-1"
            >
              Clear All
            </button>
          </div>
        )}

        {/* Full-Width Fuaark-Style 4-Column Product Grid */}
        <div className="pt-2">
          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : loadError ? (
            <EmptyState
              title="Unable to Load Catalog"
              description="There was a connection issue fetching products. Please refresh and try again."
              action={{ label: 'Retry', onClick: () => window.location.reload() }}
            />
          ) : filteredProducts.length === 0 ? (
            <EmptyState
              title="No Matching Gear"
              description="Try clearing a filter or broadening your search query."
              action={{ label: 'Reset Filters', onClick: resetAllFilters }}
            />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10">
              {filteredProducts.map((product, idx) => (
                <ProductCard key={product.id} product={product} priority={idx < 4} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Filter Drawer (Desktop & Mobile — clean Fuaark pattern) */}
      <Drawer
        open={isFilterDrawerOpen}
        onClose={() => setIsFilterDrawerOpen(false)}
        side="right"
        widthClassName="w-80 max-w-[88vw]"
        ariaLabel="Filter products"
      >
        <div className="px-6 py-5 border-b border-vortx-gray-light flex items-center justify-between bg-vortx-black">
          <span className="font-display text-sm font-black uppercase tracking-widest text-vortx-white">
            Filter Gear
          </span>
          <button
            type="button"
            onClick={() => setIsFilterDrawerOpen(false)}
            aria-label="Close filters"
            className="p-1.5 rounded-md text-vortx-gray hover:text-vortx-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-6 bg-vortx-dark">
          <FilterPanel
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

        <div className="p-5 border-t border-vortx-gray-light bg-vortx-black flex gap-2.5">
          <Button
            variant="outline"
            size="md"
            fullWidth
            onClick={() => {
              resetAllFilters();
              setIsFilterDrawerOpen(false);
            }}
          >
            Reset
          </Button>
          <Button
            variant="primary"
            size="md"
            fullWidth
            onClick={() => setIsFilterDrawerOpen(false)}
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
        <div className="bg-vortx-black min-h-screen py-14">
          <div className="vortx-container">
            <ProductGridSkeleton count={4} />
          </div>
        </div>
      }
    >
      <ShopContent initialProducts={initialProducts} />
    </Suspense>
  );
}
