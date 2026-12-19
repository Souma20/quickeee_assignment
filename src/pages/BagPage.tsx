import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { OrderSummaryCard } from '../components/OrderSummaryCard'
import { StepProgress } from '../components/StepProgress'
import { PRODUCTS } from '../data/products'
import { useStore } from '../store/StoreContext'
import { calcDiscountPercent, formatINR } from '../utils/format'
import { getUnitMrp, getUnitPrice } from '../utils/pricing'

export function BagPage() {
  const {
    bag,
    totals,
    appliedCoupon,
    updateQty,
    removeItem,
    changeVariant,
    moveToWishlist,
    removeCoupon,
    addToBag,
  } = useStore()

  // Pick a quick low-cost item to suggest when just under the free delivery threshold
  const suggestedAddon = PRODUCTS.find(
    (p) =>
      p.price <= 900 &&
      !bag.some((entry) => entry.productId === p.id),
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3">
        <StepProgress current={2} />
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-espresso">
              Your bag
            </h1>
            <p className="text-sm text-muted mt-1">
              {totals.itemCount === 0
                ? 'Nothing brewing in here yet.'
                : `${totals.itemCount} ${totals.itemCount === 1 ? 'item' : 'items'} ready for checkout.`}
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-roast hover:text-espresso transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Keep browsing
          </Link>
        </div>
      </div>

      {bag.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your bag is empty"
          description="Looks like you haven't picked any beans, ceramics, or brew tools yet. Let's fix that."
          actionLabel="Browse catalogue"
          actionTo="/"
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Bag line items */}
          <div className="lg:col-span-7 space-y-4">
            <ul className="space-y-3" aria-label="Items in your bag">
              {bag.map((entry) => {
                const product = PRODUCTS.find((p) => p.id === entry.productId)
                if (!product) return null
                const variant =
                  product.variants.find((v) => v.id === entry.variantId) ?? product.variants[0]
                const unitPrice = getUnitPrice(product, variant)
                const unitMrp = getUnitMrp(product, variant)
                const linePrice = unitPrice * entry.quantity
                const lineMrp = unitMrp * entry.quantity
                const discountPct = calcDiscountPercent(unitPrice, unitMrp)

                return (
                  <li
                    key={`${entry.productId}-${entry.variantId}`}
                    className="rounded-3xl border border-stone-border bg-paper p-3.5 sm:p-4 flex gap-3.5 sm:gap-4"
                  >
                    <img
                      src={product.image}
                      alt={product.altLabel}
                      className="w-22 h-28 sm:w-26 sm:h-34 object-cover rounded-2xl bg-linen border border-stone-border/60 shrink-0"
                    />

                    <div className="min-w-0 flex-1 flex flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                            {product.brand}
                          </p>
                          <h2 className="font-display text-base sm:text-lg font-bold text-espresso leading-snug">
                            {product.name}
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(entry.productId, entry.variantId)}
                          aria-label={`Remove ${product.name} (${variant.label})`}
                          className="w-9 h-9 -mr-1 -mt-1 rounded-full flex items-center justify-center text-muted hover:text-terracotta hover:bg-terracotta-soft/60 transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      {/* Inline variant selector */}
                      <div className="mt-2">
                        <label
                          htmlFor={`variant-${entry.productId}-${entry.variantId}`}
                          className="sr-only"
                        >
                          Change {product.variantType} for {product.name}
                        </label>
                        <select
                          id={`variant-${entry.productId}-${entry.variantId}`}
                          value={variant.id}
                          onChange={(e) =>
                            changeVariant(entry.productId, entry.variantId, e.target.value)
                          }
                          className="max-w-full h-8 pl-2.5 pr-7 rounded-lg border border-stone-border bg-cream text-xs font-medium text-espresso cursor-pointer"
                        >
                          {product.variants.map((v) => (
                            <option key={v.id} value={v.id}>
                              {v.label}
                              {v.priceDelta
                                ? ` (${v.priceDelta > 0 ? '+' : ''}${formatINR(v.priceDelta)})`
                                : ''}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Price & qty row */}
                      <div className="mt-auto pt-3 flex items-end justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <div className="inline-flex items-center rounded-full border border-stone-border bg-cream h-9 px-0.5">
                            <button
                              type="button"
                              onClick={() => {
                                if (entry.quantity <= 1) {
                                  removeItem(entry.productId, entry.variantId)
                                } else {
                                  updateQty(entry.productId, entry.variantId, entry.quantity - 1)
                                }
                              }}
                              aria-label={
                                entry.quantity <= 1
                                  ? `Remove ${product.name}`
                                  : `Decrease quantity of ${product.name}`
                              }
                              className="w-8 h-8 rounded-full flex items-center justify-center text-espresso hover:bg-linen cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <span
                              className="w-6 text-center text-xs font-bold tabular-nums"
                              aria-live="polite"
                            >
                              {entry.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQty(entry.productId, entry.variantId, entry.quantity + 1)
                              }
                              disabled={entry.quantity >= 10}
                              aria-label={`Increase quantity of ${product.name}`}
                              className="w-8 h-8 rounded-full flex items-center justify-center text-espresso hover:bg-linen disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => moveToWishlist(entry.productId, entry.variantId)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-espresso transition-colors cursor-pointer px-1.5 py-1"
                          >
                            <Heart className="w-3.5 h-3.5" aria-hidden="true" />
                            <span className="hidden sm:inline">Save for later</span>
                          </button>
                        </div>

                        <div className="text-right">
                          <div className="flex items-baseline gap-1.5 justify-end">
                            <span className="text-base font-bold text-espresso tabular-nums">
                              {formatINR(linePrice)}
                            </span>
                            {discountPct > 0 && (
                              <span className="text-xs text-muted line-through tabular-nums">
                                {formatINR(lineMrp)}
                              </span>
                            )}
                          </div>
                          {entry.quantity > 1 && (
                            <p className="text-[11px] text-muted tabular-nums">
                              {formatINR(unitPrice)} each
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>

            {/* Helpful free-delivery add-on nudge */}
            {totals.amountToFreeDelivery > 0 && suggestedAddon && (
              <div className="rounded-2xl border border-dashed border-terracotta/40 bg-terracotta-soft/50 p-3.5 flex items-center gap-3">
                <img
                  src={suggestedAddon.image}
                  alt={suggestedAddon.altLabel}
                  className="w-12 h-14 object-cover rounded-xl bg-linen shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-terracotta-dark">
                    Top up for free delivery
                  </p>
                  <p className="text-sm font-semibold text-espresso truncate">
                    {suggestedAddon.name}{' '}
                    <span className="tabular-nums font-bold">
                      · {formatINR(suggestedAddon.price)}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => addToBag(suggestedAddon.id, suggestedAddon.variants[0].id, 1)}
                  className="h-9 px-3.5 rounded-full bg-espresso text-paper text-xs font-semibold hover:bg-terracotta transition-colors cursor-pointer shrink-0"
                >
                  + Add
                </button>
              </div>
            )}
          </div>

          {/* Right column: coupons + summary */}
          <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-22">
            {/* Coupons card */}
            <div className="rounded-3xl border border-stone-border bg-paper p-4 sm:p-5">
              {appliedCoupon ? (
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-sage-soft text-sage flex items-center justify-center shrink-0">
                      <Tag className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold bg-sage-soft text-sage px-2 py-0.5 rounded">
                          {appliedCoupon.code}
                        </span>
                        <span className="text-xs font-semibold text-sage tabular-nums">
                          Saving {formatINR(totals.couponDiscount)}
                        </span>
                      </div>
                      <p className="text-xs text-muted mt-1 line-clamp-1">{appliedCoupon.title}</p>
                      <Link
                        to="/coupons"
                        className="inline-flex items-center gap-0.5 text-xs font-semibold text-espresso hover:text-terracotta mt-1.5"
                      >
                        Change coupon
                        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeCoupon()}
                    aria-label={`Remove coupon ${appliedCoupon.code}`}
                    className="inline-flex items-center gap-1 h-8 px-2.5 rounded-full border border-stone-border text-xs font-medium text-roast hover:border-terracotta hover:text-terracotta-dark transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    Remove
                  </button>
                </div>
              ) : (
                <Link
                  to="/coupons"
                  className="flex items-center justify-between gap-3 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-terracotta-soft text-terracotta-dark flex items-center justify-center shrink-0">
                      <Tag className="w-4.5 h-4.5" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-espresso group-hover:text-terracotta transition-colors">
                        Apply a coupon
                      </p>
                      <p className="text-xs text-muted">Save up to ₹500 on this order</p>
                    </div>
                  </div>
                  <ChevronRight
                    className="w-5 h-5 text-muted group-hover:text-terracotta group-hover:translate-x-0.5 transition-all shrink-0"
                    aria-hidden="true"
                  />
                </Link>
              )}
            </div>

            <OrderSummaryCard
              totals={totals}
              showDeliveryBar
              showSavingsBanner
              footer={
                <Link
                  to="/checkout"
                  className="w-full h-12 px-6 rounded-full bg-terracotta hover:bg-terracotta-dark text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors tabular-nums"
                >
                  <span>Proceed to checkout · {formatINR(totals.amountPayable)}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              }
            />
          </div>
        </div>
      )}
    </div>
  )
}
