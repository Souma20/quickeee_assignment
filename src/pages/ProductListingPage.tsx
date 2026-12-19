import { ChevronDown, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { EmptyState } from '../components/EmptyState'
import { ProductCard } from '../components/ProductCard'
import { ProductSkeleton } from '../components/ProductSkeleton'
import { StepProgress } from '../components/StepProgress'
import { VariantSheet } from '../components/VariantSheet'
import { CATEGORIES, PRODUCTS } from '../data/products'
import type { Category, Product, SortOption } from '../types/store'
import { calcDiscountPercent } from '../utils/format'

type PriceBucket = 'all' | 'under-1000' | '1000-2500' | 'above-2500'

const PRICE_BUCKETS: Array<{ id: PriceBucket; label: string }> = [
  { id: 'all', label: 'Any price' },
  { id: 'under-1000', label: 'Under ₹1,000' },
  { id: '1000-2500', label: '₹1,000 – ₹2,500' },
  { id: 'above-2500', label: 'Above ₹2,500' },
]

export function ProductListingPage() {
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState<Category>('All')
  const [priceBucket, setPriceBucket] = useState<PriceBucket>('all')
  const [sortBy, setSortBy] = useState<SortOption>('featured')
  const [query, setQuery] = useState('')
  const [showFiltersMobile, setShowFiltersMobile] = useState(false)
  const [activeProduct, setActiveProduct] = useState<Product | null>(null)
  const [preferredVariantId, setPreferredVariantId] = useState<string | undefined>()
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 380)
    return () => window.clearTimeout(timer)
  }, [])

  // Quick "/" shortcut focuses search like a thoughtful web storefront
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const filteredProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase()

    const matches = PRODUCTS.filter((p) => {
      if (category !== 'All' && p.category !== category) return false

      if (priceBucket === 'under-1000' && p.price >= 1000) return false
      if (priceBucket === '1000-2500' && (p.price < 1000 || p.price > 2500)) return false
      if (priceBucket === 'above-2500' && p.price <= 2500) return false

      if (normalized) {
        const haystack = `${p.name} ${p.brand} ${p.category} ${p.meta} ${p.description}`.toLowerCase()
        if (!haystack.includes(normalized)) return false
      }
      return true
    })

    const sorted = [...matches]
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price)
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price)
    } else if (sortBy === 'discount-desc') {
      sorted.sort(
        (a, b) => calcDiscountPercent(b.price, b.mrp) - calcDiscountPercent(a.price, a.mrp),
      )
    }

    return sorted
  }, [category, priceBucket, sortBy, query])

  const hasActiveFilters = category !== 'All' || priceBucket !== 'all' || query.trim() !== ''

  const resetFilters = () => {
    setCategory('All')
    setPriceBucket('all')
    setSortBy('featured')
    setQuery('')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <StepProgress current={1} />

        <div className="rounded-3xl bg-paper border border-stone-border p-5 sm:p-7 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-terracotta-dark mb-2">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Morning Ritual Catalogue
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-espresso leading-[1.08]">
              Objects made for a slower cup.
            </h1>
            <p className="mt-2.5 text-sm sm:text-[15px] text-roast leading-relaxed">
              Small-batch Indian coffees, hand-thrown stoneware, and precision brew tools. Free
              shipping above <span className="font-semibold tabular-nums">₹999</span>.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 text-xs text-muted">
            <span className="px-3 py-1.5 rounded-full bg-cream border border-stone-border font-medium tabular-nums">
              {PRODUCTS.length} pieces
            </span>
            <span className="px-3 py-1.5 rounded-full bg-sage-soft text-sage font-semibold">
              Up to 31% off
            </span>
          </div>
        </div>
      </div>

      {/* Search, filter & sort bar */}
      <section className="space-y-3" aria-label="Filter and sort products">
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="catalog-search" className="sr-only">
              Search coffees, brands, or brewing gear
            </label>
            <input
              ref={searchRef}
              id="catalog-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search beans, ceramic drippers, kettles…  (press /)"
              className="w-full h-11 pl-10 pr-10 rounded-full border border-stone-border bg-paper text-sm text-espresso placeholder:text-muted/75 focus:border-espresso"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-espresso absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowFiltersMobile((v) => !v)}
              aria-expanded={showFiltersMobile}
              className={`sm:hidden inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-full border text-xs font-semibold cursor-pointer ${
                priceBucket !== 'all' || showFiltersMobile
                  ? 'border-espresso bg-espresso text-paper'
                  : 'border-stone-border bg-paper text-espresso'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              Price
            </button>

            <div className="relative flex-1 sm:flex-initial">
              <label htmlFor="catalog-sort" className="sr-only">
                Sort products
              </label>
              <select
                id="catalog-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full sm:w-auto h-11 pl-4 pr-10 rounded-full border border-stone-border bg-paper text-sm font-medium text-espresso cursor-pointer appearance-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to high</option>
                <option value="price-desc">Price: High to low</option>
                <option value="discount-desc">Discount: Best first</option>
              </select>
              <ChevronDown
                className="w-4 h-4 text-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>

        {/* Category pills */}
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
          role="tablist"
          aria-label="Product categories"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={`h-9 px-4 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap border transition-colors cursor-pointer shrink-0 ${
                  active
                    ? 'bg-espresso text-paper border-espresso'
                    : 'bg-paper text-roast border-stone-border hover:border-espresso/40'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>

        {/* Price range chips */}
        <div
          className={`flex-wrap items-center gap-2 pt-0.5 ${
            showFiltersMobile ? 'flex' : 'hidden sm:flex'
          }`}
        >
          <span className="text-xs font-medium text-muted mr-1">Price:</span>
          {PRICE_BUCKETS.map((bucket) => {
            const active = priceBucket === bucket.id
            return (
              <button
                key={bucket.id}
                type="button"
                onClick={() => setPriceBucket(bucket.id)}
                className={`h-8 px-3 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-terracotta-soft text-terracotta-dark border-terracotta/40'
                    : 'bg-transparent text-roast border-stone-border hover:border-espresso/30'
                }`}
              >
                {bucket.label}
              </button>
            )
          })}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="ml-auto text-xs font-semibold text-terracotta-dark hover:underline underline-offset-2 cursor-pointer"
            >
              Reset all filters
            </button>
          )}
        </div>
      </section>

      {/* Results count */}
      {!loading && (
        <p className="text-xs font-medium text-muted" aria-live="polite">
          Showing <span className="text-espresso font-semibold tabular-nums">{filteredProducts.length}</span>{' '}
          {filteredProducts.length === 1 ? 'product' : 'products'}
          {category !== 'All' ? ` in ${category}` : ''}
          {query.trim() ? ` matching “${query.trim()}”` : ''}
        </p>
      )}

      {/* Product grid */}
      {loading ? (
        <div
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5"
          aria-label="Loading products"
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductSkeleton key={i} />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matches found"
          description="Try a different keyword, loosen your price filter, or jump back to the full collection."
          actionLabel="Reset filters"
          onAction={resetFilters}
        />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpenVariants={(p, variantId) => {
                setPreferredVariantId(variantId)
                setActiveProduct(p)
              }}
            />
          ))}
        </div>
      )}

      <VariantSheet
        product={activeProduct}
        initialVariantId={preferredVariantId}
        onClose={() => setActiveProduct(null)}
      />
    </div>
  )
}
