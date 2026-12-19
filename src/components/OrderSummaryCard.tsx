import { Sparkles, Truck } from 'lucide-react'
import type { BagTotals } from '../types/store'
import { formatINR } from '../utils/format'

interface OrderSummaryCardProps {
  totals: BagTotals
  title?: string
  showSavingsBanner?: boolean
  showDeliveryBar?: boolean
  footer?: React.ReactNode
}

export function OrderSummaryCard({
  totals,
  title = 'Price details',
  showSavingsBanner = true,
  showDeliveryBar = false,
  footer,
}: OrderSummaryCardProps) {
  return (
    <section
      className="rounded-3xl border border-stone-border bg-paper p-5 sm:p-6 shadow-xs"
      aria-label={title}
    >
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-stone-border">
        <h2 className="font-display text-lg font-bold text-espresso">{title}</h2>
        <span className="text-xs font-medium text-muted tabular-nums">
          {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}
        </span>
      </div>

      {showDeliveryBar && totals.itemCount > 0 && (
        <div className="mt-4 rounded-2xl bg-cream border border-stone-border/80 p-3.5">
          <div className="flex items-center gap-2 text-xs font-medium">
            <Truck
              className={`w-4 h-4 shrink-0 ${
                totals.deliveryFee === 0 ? 'text-sage' : 'text-terracotta'
              }`}
              aria-hidden="true"
            />
            {totals.deliveryFee === 0 ? (
              <span className="text-sage">Free delivery unlocked!</span>
            ) : (
              <span className="text-espresso">
                Add{' '}
                <strong className="font-bold tabular-nums">
                  {formatINR(totals.amountToFreeDelivery)}
                </strong>{' '}
                more for free delivery
              </span>
            )}
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-linen overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                totals.deliveryFee === 0 ? 'bg-sage' : 'bg-terracotta'
              }`}
              style={{ width: `${totals.freeDeliveryProgress}%` }}
            />
          </div>
        </div>
      )}

      <dl className="mt-4 space-y-3 text-sm">
        <div className="flex items-center justify-between text-roast">
          <dt>Total MRP</dt>
          <dd className="tabular-nums font-medium">{formatINR(totals.totalMrp)}</dd>
        </div>

        <div className="flex items-center justify-between text-sage">
          <dt>Product discount</dt>
          <dd className="tabular-nums font-medium">
            {totals.productDiscount > 0 ? `-${formatINR(totals.productDiscount)}` : formatINR(0)}
          </dd>
        </div>

        {totals.couponDiscount > 0 && totals.appliedCoupon && (
          <div className="flex items-center justify-between text-sage">
            <dt className="flex items-center gap-1.5">
              <span>Coupon</span>
              <span className="font-mono text-[11px] bg-sage-soft text-sage px-1.5 py-0.5 rounded font-semibold">
                {totals.appliedCoupon.code}
              </span>
            </dt>
            <dd className="tabular-nums font-medium">-{formatINR(totals.couponDiscount)}</dd>
          </div>
        )}

        <div className="flex items-center justify-between text-roast">
          <dt>Delivery fee</dt>
          <dd className="tabular-nums font-medium">
            {totals.deliveryFee === 0 ? (
              <span className="text-sage font-semibold">FREE</span>
            ) : (
              formatINR(totals.deliveryFee)
            )}
          </dd>
        </div>
      </dl>

      <div className="mt-4 pt-4 border-t border-dashed border-stone-border flex items-baseline justify-between">
        <span className="font-display text-base font-bold text-espresso">Amount payable</span>
        <span className="font-display text-2xl font-extrabold text-espresso tabular-nums">
          {formatINR(totals.amountPayable)}
        </span>
      </div>

      {showSavingsBanner && totals.totalSavings > 0 && (
        <div className="mt-4 rounded-xl bg-sage-soft text-sage px-3.5 py-2.5 flex items-center gap-2 text-xs font-semibold">
          <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="tabular-nums">
            You&apos;re saving {formatINR(totals.totalSavings)} on this order
          </span>
        </div>
      )}

      {footer && <div className="mt-5">{footer}</div>}
    </section>
  )
}
