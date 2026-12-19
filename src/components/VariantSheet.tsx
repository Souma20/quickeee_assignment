import { Check, Minus, Plus, Star, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useStore } from '../store/StoreContext'
import type { Product } from '../types/store'
import { calcDiscountPercent, formatINR } from '../utils/format'
import { getUnitMrp, getUnitPrice } from '../utils/pricing'

interface VariantSheetProps {
  product: Product | null
  initialVariantId?: string
  onClose: () => void
}

export function VariantSheet({ product, initialVariantId, onClose }: VariantSheetProps) {
  const { addToBag } = useStore()
  const [selectedId, setSelectedId] = useState('')
  const [qty, setQty] = useState(1)

  useEffect(() => {
    if (!product) return
    setSelectedId(initialVariantId ?? product.variants[0]?.id ?? '')
    setQty(1)
  }, [product, initialVariantId])

  useEffect(() => {
    if (!product) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [product, onClose])

  if (!product) return null

  const activeVariant =
    product.variants.find((v) => v.id === selectedId) ?? product.variants[0]
  const unitPrice = getUnitPrice(product, activeVariant)
  const unitMrp = getUnitMrp(product, activeVariant)
  const discountPct = calcDiscountPercent(unitPrice, unitMrp)

  const handleAdd = () => {
    addToBag(product.id, activeVariant.id, qty)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="variant-sheet-title"
    >
      <div
        className="absolute inset-0 bg-espresso/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-paper shadow-2xl border border-stone-border max-h-[90dvh] flex flex-col animate-slide-up sm:animate-modal-in overflow-hidden">
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <span className="w-10 h-1 rounded-full bg-stone-border" aria-hidden="true" />
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close variant picker"
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-cream/90 border border-stone-border flex items-center justify-center text-espresso hover:bg-linen transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="overflow-y-auto px-5 pt-4 pb-6 sm:p-6">
          <div className="flex gap-4 items-start pr-10">
            <img
              src={product.image}
              alt={product.altLabel}
              className="w-24 h-30 sm:w-28 sm:h-36 object-cover rounded-2xl bg-linen border border-stone-border/60 shrink-0"
            />
            <div className="min-w-0 pt-0.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                {product.brand}
              </p>
              <h2
                id="variant-sheet-title"
                className="font-display text-xl sm:text-2xl font-bold text-espresso leading-tight mt-0.5"
              >
                {product.name}
              </h2>
              <div className="flex items-center gap-1.5 mt-1.5 text-xs text-muted">
                <Star className="w-3.5 h-3.5 fill-amber-warm text-amber-warm" aria-hidden="true" />
                <span className="font-semibold text-espresso tabular-nums">{product.rating}</span>
                <span>({product.reviewCount} reviews)</span>
              </div>
              <div className="flex items-baseline gap-2 mt-2.5 flex-wrap">
                <span className="text-lg font-bold text-espresso tabular-nums">
                  {formatINR(unitPrice)}
                </span>
                {discountPct > 0 && (
                  <>
                    <span className="text-sm text-muted line-through tabular-nums">
                      {formatINR(unitMrp)}
                    </span>
                    <span className="text-xs font-semibold text-terracotta-dark bg-terracotta-soft px-2 py-0.5 rounded-full">
                      {discountPct}% off
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <p className="mt-4 text-sm text-roast leading-relaxed">{product.description}</p>
          <p className="mt-1.5 text-xs font-mono text-muted">{product.meta}</p>

          <div className="mt-5">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-roast">
                Choose {product.variantType}
              </span>
              <span className="text-xs text-muted">{activeVariant.label}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="radiogroup" aria-label={product.variantType}>
              {product.variants.map((variant) => {
                const isSelected = variant.id === activeVariant.id
                return (
                  <button
                    key={variant.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedId(variant.id)}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all cursor-pointer min-h-[48px] ${
                      isSelected
                        ? 'border-espresso bg-cream shadow-xs'
                        : 'border-stone-border bg-white hover:border-espresso/40'
                    }`}
                  >
                    {variant.swatchHex ? (
                      <span
                        className="w-5 h-5 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: variant.swatchHex }}
                        aria-hidden="true"
                      />
                    ) : (
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                          isSelected ? 'border-espresso bg-espresso text-paper' : 'border-stone-border'
                        }`}
                        aria-hidden="true"
                      >
                        {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-espresso truncate">
                        {variant.label}
                      </span>
                      {variant.sublabel && (
                        <span className="block text-[11px] text-muted truncate">
                          {variant.sublabel}
                        </span>
                      )}
                    </span>
                    {variant.priceDelta ? (
                      <span className="text-xs font-medium text-roast tabular-nums shrink-0">
                        {variant.priceDelta > 0 ? '+' : ''}
                        {formatINR(variant.priceDelta)}
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="border-t border-stone-border bg-paper px-5 py-4 sm:px-6 flex items-center gap-3">
          <div className="inline-flex items-center rounded-full border border-stone-border bg-cream h-12 px-1">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={qty <= 1}
              aria-label="Decrease quantity"
              className="w-9 h-9 rounded-full flex items-center justify-center text-espresso hover:bg-linen disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
            >
              <Minus className="w-4 h-4" aria-hidden="true" />
            </button>
            <span className="w-7 text-center text-sm font-semibold tabular-nums" aria-live="polite">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(10, q + 1))}
              aria-label="Increase quantity"
              className="w-9 h-9 rounded-full flex items-center justify-center text-espresso hover:bg-linen cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="flex-1 h-12 px-5 rounded-full bg-terracotta hover:bg-terracotta-dark text-white text-sm font-semibold transition-colors cursor-pointer tabular-nums"
          >
            Add to bag · {formatINR(unitPrice * qty)}
          </button>
        </div>
      </div>
    </div>
  )
}
