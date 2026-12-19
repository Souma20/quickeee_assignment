import { Heart, Plus } from 'lucide-react'
import { useState } from 'react'
import { useStore } from '../store/StoreContext'
import type { Product } from '../types/store'
import { calcDiscountPercent, formatINR } from '../utils/format'

interface ProductCardProps {
  product: Product
  onOpenVariants: (product: Product, preferredVariantId?: string) => void
}

export function ProductCard({ product, onOpenVariants }: ProductCardProps) {
  const { wishlist, toggleWishlist } = useStore()
  const [hoveredVariantId, setHoveredVariantId] = useState<string>(product.variants[0].id)
  const isSaved = wishlist.includes(product.id)
  const discountPct = calcDiscountPercent(product.price, product.mrp)
  const hasSwatches = product.variants.some((v) => Boolean(v.swatchHex))

  return (
    <article className="group rounded-2xl border border-stone-border bg-paper p-2.5 sm:p-3 flex flex-col transition-all duration-200 hover:border-espresso/30 hover:shadow-md">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-linen">
        <button
          type="button"
          onClick={() => onOpenVariants(product, hoveredVariantId)}
          className="block w-full h-full cursor-pointer text-left"
          aria-label={`View options for ${product.name}`}
        >
          <img
            src={product.image}
            alt={product.altLabel}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.045]"
          />
        </button>

        {product.badge && (
          <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-paper/95 backdrop-blur-xs border border-stone-border/70 text-[11px] font-semibold text-espresso">
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={
            isSaved
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          aria-pressed={isSaved}
          className="absolute top-2 right-2 w-10 h-10 rounded-full bg-paper/92 backdrop-blur-xs border border-stone-border/70 flex items-center justify-center text-espresso hover:bg-white transition-colors cursor-pointer"
        >
          <Heart
            className={`w-[17px] h-[17px] transition-colors ${
              isSaved ? 'fill-terracotta text-terracotta' : 'text-roast'
            }`}
            aria-hidden="true"
          />
        </button>

        {/* Subtle desktop hover pill */}
        <button
          type="button"
          onClick={() => onOpenVariants(product, hoveredVariantId)}
          className="hidden sm:inline-flex items-center gap-1.5 absolute bottom-2.5 left-2.5 right-2.5 h-10 justify-center rounded-full bg-espresso/92 text-paper text-xs font-semibold opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 focus-visible:opacity-100 focus-visible:translate-y-0 transition-all duration-200 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Choose {product.variantType.toLowerCase()} & add
        </button>
      </div>

      <div className="pt-3 px-0.5 flex flex-col flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted truncate">
            {product.brand}
          </p>
          {discountPct > 0 && (
            <span className="text-[11px] font-bold text-terracotta-dark shrink-0 tabular-nums">
              {discountPct}% off
            </span>
          )}
        </div>

        <h3 className="mt-1 font-display text-[15px] sm:text-base font-bold text-espresso leading-snug line-clamp-1">
          <button
            type="button"
            onClick={() => onOpenVariants(product, hoveredVariantId)}
            className="text-left hover:text-terracotta transition-colors cursor-pointer"
          >
            {product.name}
          </button>
        </h3>

        <p className="mt-0.5 text-xs text-muted line-clamp-1">{product.meta}</p>

        {hasSwatches ? (
          <div className="mt-2.5 flex items-center gap-1.5" aria-label={`Available ${product.variantType}`}>
            {product.variants.map((variant) => (
              <button
                key={variant.id}
                type="button"
                onClick={() => setHoveredVariantId(variant.id)}
                title={variant.label}
                aria-label={`Select ${variant.label}`}
                aria-pressed={hoveredVariantId === variant.id}
                className={`w-4.5 h-4.5 rounded-full border transition-transform cursor-pointer ${
                  hoveredVariantId === variant.id
                    ? 'border-espresso scale-110 ring-1 ring-espresso ring-offset-1 ring-offset-paper'
                    : 'border-black/15 hover:scale-105'
                }`}
                style={{ backgroundColor: variant.swatchHex }}
              />
            ))}
            <span className="text-[11px] text-muted ml-1">
              {product.variants.length} finishes
            </span>
          </div>
        ) : (
          <p className="mt-2.5 text-[11px] text-muted">
            {product.variants.length} {product.variantType.toLowerCase()} options
          </p>
        )}

        <div className="pt-3 mt-auto flex items-end justify-between gap-2">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-base sm:text-[17px] font-bold text-espresso tabular-nums">
              {formatINR(product.price)}
            </span>
            {discountPct > 0 && (
              <span className="text-xs text-muted line-through tabular-nums">
                {formatINR(product.mrp)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onOpenVariants(product, hoveredVariantId)}
            aria-label={`Add ${product.name} to bag`}
            className="inline-flex items-center justify-center min-w-[40px] h-10 px-3 rounded-full bg-espresso text-paper text-xs font-semibold hover:bg-terracotta transition-colors cursor-pointer shrink-0 gap-1"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="sm:hidden">Add</span>
          </button>
        </div>
      </div>
    </article>
  )
}
