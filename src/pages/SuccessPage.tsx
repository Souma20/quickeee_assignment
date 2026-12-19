import {
  AlertCircle,
  CalendarDays,
  Check,
  Download,
  MapPin,
  Printer,
  RotateCcw,
  Share2,
  ShoppingBag,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { OrderSummaryCard } from '../components/OrderSummaryCard'
import { StepProgress } from '../components/StepProgress'
import { useStore } from '../store/StoreContext'
import { formatDateTimeIST, formatDeliveryDate, formatINR } from '../utils/format'
import { buildReceiptText, downloadReceipt } from '../utils/receipt'

const CONFETTI_DOTS = [
  { left: '12%', delay: '0.1s', color: '#D44E2A', size: 'w-2 h-2 rounded-full' },
  { left: '24%', delay: '0.25s', color: '#3D6649', size: 'w-2.5 h-1.5 rounded-sm' },
  { left: '37%', delay: '0.05s', color: '#D4A359', size: 'w-2 h-2 rounded-full' },
  { left: '52%', delay: '0.3s', color: '#1C1814', size: 'w-2 h-1.5 rounded-sm' },
  { left: '66%', delay: '0.15s', color: '#D44E2A', size: 'w-2.5 h-2 rounded-full' },
  { left: '78%', delay: '0.28s', color: '#3D6649', size: 'w-2 h-2 rounded-sm' },
  { left: '89%', delay: '0.1s', color: '#D4A359', size: 'w-2 h-2 rounded-full' },
]

export function SuccessPage() {
  const navigate = useNavigate()
  const { lastOrder, paymentFailure, setPaymentFailure, clearBag, pushToast } = useStore()
  const [shared, setShared] = useState(false)

  // Mock failure path with clean retry back to Checkout
  if (paymentFailure) {
    return (
      <div className="space-y-6 max-w-xl mx-auto">
        <StepProgress current={4} />
        <div className="rounded-3xl border border-terracotta/30 bg-paper p-7 sm:p-10 text-center shadow-xs">
          <div className="mx-auto w-16 h-16 rounded-full bg-terracotta-soft text-terracotta flex items-center justify-center mb-5">
            <AlertCircle className="w-8 h-8" aria-hidden="true" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-terracotta-dark">
            Payment didn&apos;t go through
          </p>
          <h1 className="font-display text-3xl font-extrabold text-espresso mt-2 tracking-tight">
            Simulated payment declined
          </h1>
          <p className="text-sm text-roast mt-3 leading-relaxed">
            {paymentFailure.reason}
          </p>
          <div className="mt-4 rounded-2xl bg-cream border border-stone-border p-3.5 text-left text-xs text-roast">
            <p className="font-semibold text-espresso">Attempted via {paymentFailure.methodLabel}</p>
            <p className="mt-1 text-muted">{paymentFailure.suggestion}</p>
          </div>
          <p className="mt-3 text-xs text-muted">
            Your bag, coupon, and delivery address are safely saved.
          </p>

          <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => {
                setPaymentFailure(null)
                navigate('/checkout')
              }}
              className="h-12 px-7 rounded-full bg-terracotta hover:bg-terracotta-dark text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Retry payment
            </button>
            <Link
              to="/bag"
              onClick={() => setPaymentFailure(null)}
              className="h-12 px-6 rounded-full border border-stone-border text-espresso text-sm font-semibold inline-flex items-center justify-center hover:bg-linen transition-colors"
            >
              Review bag
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!lastOrder) {
    return (
      <div className="space-y-6">
        <StepProgress current={5} />
        <EmptyState
          icon={ShoppingBag}
          title="No recent order yet"
          description="Once you complete checkout, your order confirmation and receipt will appear right here."
          actionLabel="Start shopping"
          actionTo="/"
        />
      </div>
    )
  }

  const handleContinueShopping = () => {
    clearBag()
    navigate('/')
  }

  const handleShare = async () => {
    const text = buildReceiptText(lastOrder)
    if (navigator.share) {
      try {
        await navigator.share({
          title: `kāru. Order ${lastOrder.orderId}`,
          text,
        })
        return
      } catch {
        // user cancelled share sheet or browser denied
      }
    }
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // ignore insecure clipboard error
    }
    setShared(true)
    pushToast({ message: 'Receipt summary copied to clipboard', durationMs: 2200 })
    window.setTimeout(() => setShared(false), 2000)
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="no-print">
        <StepProgress current={5} />
      </div>

      {/* Hero confirmation banner */}
      <section className="relative overflow-hidden rounded-3xl border border-sage/30 bg-paper p-7 sm:p-10 text-center print-card">
        {/* Tasteful minimal confetti burst */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 no-print" aria-hidden="true">
          {CONFETTI_DOTS.map((dot, idx) => (
            <span
              key={idx}
              className={`confetti-piece absolute top-2 ${dot.size}`}
              style={{
                left: dot.left,
                backgroundColor: dot.color,
                animationDelay: dot.delay,
              }}
            />
          ))}
        </div>

        <div className="relative mx-auto w-18 h-18 flex items-center justify-center mb-5">
          <span
            className="success-ring absolute inset-0 rounded-full bg-sage-soft"
            aria-hidden="true"
          />
          <svg
            className="relative w-18 h-18"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="32"
              cy="32"
              r="30"
              stroke="#3D6649"
              strokeWidth="3"
              fill="#E6F0E8"
              className="success-circle"
            />
            <path
              d="M20 33.5L28 41.5L44 24.5"
              stroke="#3D6649"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="success-check"
            />
          </svg>
        </div>

        <p className="text-xs font-semibold uppercase tracking-widest text-sage">
          Order confirmed
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-espresso mt-2 tracking-tight">
          Thank you for your order.
        </h1>
        <p className="text-sm text-roast mt-2 max-w-md mx-auto leading-relaxed">
          Your brew kit is queued for roasting and packing. We&apos;ve generated a mock receipt below.
        </p>

        {/* Key metadata strip */}
        <dl className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-3 text-left rounded-2xl bg-cream border border-stone-border p-4">
          <div>
            <dt className="text-[11px] font-medium text-muted">Order ID</dt>
            <dd className="text-xs sm:text-sm font-mono font-bold text-espresso mt-0.5 break-all">
              {lastOrder.orderId}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium text-muted">Amount paid</dt>
            <dd className="text-xs sm:text-sm font-bold text-espresso tabular-nums mt-0.5">
              {formatINR(lastOrder.totals.amountPayable)}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium text-muted">Payment method</dt>
            <dd className="text-xs sm:text-sm font-semibold text-espresso mt-0.5 break-words">
              {lastOrder.paymentSummary}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium text-muted">Date &amp; time</dt>
            <dd className="text-xs sm:text-sm font-medium text-espresso mt-0.5">
              {formatDateTimeIST(lastOrder.placedAt)}
            </dd>
          </div>
        </dl>

        {/* Receipt actions */}
        <div className="mt-5 flex items-center justify-center gap-2 flex-wrap no-print">
          <button
            type="button"
            onClick={() => downloadReceipt(lastOrder)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-stone-border bg-white text-xs font-semibold text-espresso hover:border-espresso/40 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Download receipt
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-stone-border bg-white text-xs font-semibold text-espresso hover:border-espresso/40 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            Print
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-stone-border bg-white text-xs font-semibold text-espresso hover:border-espresso/40 cursor-pointer"
          >
            {shared ? (
              <>
                <Check className="w-3.5 h-3.5 text-sage" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                Share
              </>
            )}
          </button>
        </div>
      </section>

      {/* Delivery & items grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        <div className="md:col-span-7 space-y-4">
          {/* Estimated delivery & address */}
          <section className="rounded-3xl border border-stone-border bg-paper p-5 print-card">
            <div className="flex items-start gap-3 pb-4 border-b border-stone-border">
              <div className="w-9 h-9 rounded-xl bg-sage-soft text-sage flex items-center justify-center shrink-0">
                <CalendarDays className="w-4.5 h-4.5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted">Estimated delivery</p>
                <p className="font-display text-lg font-bold text-espresso">
                  {formatDeliveryDate(lastOrder.estimatedDeliveryDate)}
                </p>
                <p className="text-xs text-roast mt-0.5">{lastOrder.deliverySlotLabel}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 pt-4">
              <div className="w-9 h-9 rounded-xl bg-linen text-roast flex items-center justify-center shrink-0">
                <MapPin className="w-4.5 h-4.5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted">Delivering to</p>
                <p className="text-sm font-semibold text-espresso mt-0.5">
                  {lastOrder.address.name}{' '}
                  <span className="text-[11px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded bg-linen text-roast ml-1">
                    {lastOrder.address.label}
                  </span>
                </p>
                <p className="text-xs text-roast mt-1 leading-relaxed">
                  {lastOrder.address.line1}
                  {lastOrder.address.line2 ? `, ${lastOrder.address.line2}` : ''}
                </p>
                <p className="text-xs text-muted mt-0.5">
                  {lastOrder.address.city}, {lastOrder.address.state} — {lastOrder.address.pincode} · +91{' '}
                  {lastOrder.address.phone}
                </p>
              </div>
            </div>
          </section>

          {/* Items summary */}
          <section className="rounded-3xl border border-stone-border bg-paper p-5 print-card">
            <h2 className="font-display text-lg font-bold text-espresso pb-3 border-b border-stone-border">
              Items ordered ({lastOrder.totals.itemCount})
            </h2>
            <ul className="divide-y divide-stone-border/70">
              {lastOrder.items.map((item) => (
                <li key={`${item.productId}-${item.variantLabel}`} className="py-3 flex gap-3 items-center">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-18 object-cover rounded-xl bg-linen shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      {item.brand}
                    </p>
                    <p className="text-sm font-bold text-espresso truncate">{item.name}</p>
                    <p className="text-xs text-muted">
                      {item.variantLabel} · Qty {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-espresso tabular-nums shrink-0">
                    {formatINR(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="md:col-span-5 space-y-4">
          <OrderSummaryCard
            totals={lastOrder.totals}
            title="Payment breakdown"
            showSavingsBanner
          />

          <button
            type="button"
            onClick={handleContinueShopping}
            className="no-print w-full h-12 px-6 rounded-full bg-espresso hover:bg-terracotta text-paper text-sm font-semibold transition-colors cursor-pointer"
          >
            Continue shopping
          </button>
        </div>
      </div>
    </div>
  )
}
