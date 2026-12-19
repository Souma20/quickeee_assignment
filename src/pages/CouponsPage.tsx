import {
  ArrowLeft,
  Award,
  Check,
  ChevronDown,
  Copy,
  Lock,
  Tag,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { StepProgress } from '../components/StepProgress'
import { COUPONS, EXPIRED_COUPONS } from '../data/coupons'
import { useStore } from '../store/StoreContext'
import type { Coupon } from '../types/store'
import { formatINR, formatShortDate } from '../utils/format'
import { evaluateCoupon, getBestCoupon } from '../utils/pricing'

export function CouponsPage() {
  const { bag, totals, appliedCoupon, applyCoupon, removeCoupon, pushToast } = useStore()
  const navigate = useNavigate()
  const [manualCode, setManualCode] = useState('')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [expandedCode, setExpandedCode] = useState<string | null>(null)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  const bestCoupon = totals.subtotal > 0 ? getBestCoupon(COUPONS, totals.subtotal) : null

  const available = COUPONS.map((coupon) => ({
    coupon,
    eval: evaluateCoupon(coupon, totals.subtotal),
  })).filter((item) => item.eval.eligible)

  const unavailable = COUPONS.map((coupon) => ({
    coupon,
    eval: evaluateCoupon(coupon, totals.subtotal),
  })).filter((item) => !item.eval.eligible)

  const handleApplyAndReturn = (coupon: Coupon) => {
    applyCoupon(coupon.code)
    navigate('/bag')
  }

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const normalized = manualCode.trim().toUpperCase()
    setErrorMsg(null)

    if (!normalized) {
      setErrorMsg('Please enter a coupon code.')
      return
    }

    if (bag.length === 0) {
      setErrorMsg('Add at least one item to your bag before applying a coupon.')
      return
    }

    if (appliedCoupon?.code === normalized) {
      setErrorMsg(`${normalized} is already applied to your bag.`)
      return
    }

    const expiredMatch = EXPIRED_COUPONS.find((c) => c.code === normalized)
    if (expiredMatch) {
      setErrorMsg(
        `Code ${expiredMatch.code} expired on ${formatShortDate(expiredMatch.expiryDate)}. Pick an active offer below.`,
      )
      return
    }

    const match = COUPONS.find((c) => c.code === normalized)
    if (!match) {
      setErrorMsg(`Code “${normalized}” doesn't exist. Double-check the spelling or pick one below.`)
      return
    }

    const check = evaluateCoupon(match, totals.subtotal)
    if (!check.eligible) {
      setErrorMsg(
        `Add ${formatINR(check.shortfall)} more to unlock ${match.code} (min. order ${formatINR(match.minOrder)}).`,
      )
      return
    }

    handleApplyAndReturn(match)
  }

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      // clipboard API can fail on insecure contexts; still show feedback gracefully
    }
    setCopiedCode(code)
    pushToast({ message: `Copied ${code} to clipboard`, durationMs: 1800 })
    window.setTimeout(() => {
      setCopiedCode((prev) => (prev === code ? null : prev))
    }, 1800)
  }

  const renderCouponCard = (coupon: Coupon, eligible: boolean, discount: number, shortfall: number) => {
    const isApplied = appliedCoupon?.code === coupon.code
    const isBest = eligible && bestCoupon?.code === coupon.code
    const isExpanded = expandedCode === coupon.code
    const isCopied = copiedCode === coupon.code
    const progress =
      coupon.minOrder > 0
        ? Math.min(100, Math.round((totals.subtotal / coupon.minOrder) * 100))
        : 100

    return (
      <article
        key={coupon.code}
        className={`rounded-3xl border p-4 sm:p-5 transition-all ${
          isApplied
            ? 'border-sage bg-sage-soft/45'
            : eligible
              ? 'border-stone-border bg-paper hover:border-espresso/30'
              : 'border-stone-border/70 bg-paper/60 opacity-85'
        }`}
      >
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`font-mono text-xs font-bold tracking-wider px-2.5 py-1 rounded-lg border border-dashed ${
                  eligible
                    ? 'bg-cream border-espresso/40 text-espresso'
                    : 'bg-linen border-stone-border text-muted'
                }`}
              >
                {coupon.code}
              </span>

              <button
                type="button"
                onClick={() => handleCopy(coupon.code)}
                aria-label={`Copy coupon code ${coupon.code}`}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted hover:text-espresso transition-colors cursor-pointer px-1.5 py-1"
              >
                {isCopied ? (
                  <>
                    <Check className="w-3 h-3 text-sage" aria-hidden="true" />
                    <span className="text-sage">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>

              {isBest && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-terracotta text-white px-2.5 py-0.5 rounded-full">
                  <Award className="w-3 h-3" aria-hidden="true" />
                  Best offer
                </span>
              )}

              {isApplied && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-sage text-white px-2.5 py-0.5 rounded-full">
                  <Check className="w-3 h-3" aria-hidden="true" />
                  Applied
                </span>
              )}
            </div>

            <h3 className="font-display text-lg font-bold text-espresso mt-2.5 leading-snug">
              {coupon.title}
            </h3>
            <p className="text-sm text-roast mt-1 leading-relaxed">{coupon.description}</p>

            <div className="mt-2.5 flex items-center gap-3 flex-wrap text-xs text-muted">
              <span className="tabular-nums">Min. order {formatINR(coupon.minOrder)}</span>
              <span aria-hidden="true">·</span>
              <span>Valid till {formatShortDate(coupon.expiryDate)}</span>
              {eligible && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-sage tabular-nums">
                    Save {formatINR(discount)}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="shrink-0">
            {isApplied ? (
              <button
                type="button"
                onClick={() => removeCoupon()}
                className="h-10 px-4 rounded-full border border-sage text-sage text-xs font-semibold hover:bg-sage-soft transition-colors cursor-pointer"
              >
                Remove
              </button>
            ) : eligible ? (
              <button
                type="button"
                onClick={() => handleApplyAndReturn(coupon)}
                className="h-10 px-5 rounded-full bg-espresso text-paper text-xs font-semibold hover:bg-terracotta transition-colors cursor-pointer"
              >
                Apply
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full bg-linen text-muted text-xs font-semibold">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                Locked
              </span>
            )}
          </div>
        </div>

        {/* Locked shortfall progress bar */}
        {!eligible && (
          <div className="mt-3.5 pt-3 border-t border-stone-border/70">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-terracotta-dark tabular-nums">
                Add {formatINR(shortfall)} more to unlock
              </span>
              <span className="text-muted tabular-nums">
                {formatINR(totals.subtotal)} / {formatINR(coupon.minOrder)}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-linen overflow-hidden">
              <div
                className="h-full rounded-full bg-terracotta/70 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Expandable terms */}
        <div className="mt-3 pt-3 border-t border-stone-border/60">
          <button
            type="button"
            onClick={() => setExpandedCode(isExpanded ? null : coupon.code)}
            aria-expanded={isExpanded}
            className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-espresso transition-colors cursor-pointer"
          >
            <span>{isExpanded ? 'Hide terms' : 'View terms & conditions'}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          {isExpanded && (
            <ul className="mt-2.5 space-y-1.5 text-xs text-roast list-disc pl-4">
              {coupon.terms.map((term, idx) => (
                <li key={idx}>{term}</li>
              ))}
            </ul>
          )}
        </div>
      </article>
    )
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex flex-col gap-3">
        <StepProgress current={3} />
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-espresso">
              Coupons &amp; offers
            </h1>
            <p className="text-sm text-muted mt-1 tabular-nums">
              {totals.itemCount > 0
                ? `Bag subtotal: ${formatINR(totals.subtotal)} · one coupon per order`
                : 'Add items to your bag to unlock these offers'}
            </p>
          </div>
          <Link
            to="/bag"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-roast hover:text-espresso transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to bag
          </Link>
        </div>
      </div>

      {/* Manual coupon code entry */}
      <section className="rounded-3xl border border-stone-border bg-paper p-5" aria-label="Enter coupon code">
        <form onSubmit={handleManualSubmit} noValidate>
          <label
            htmlFor="manual-coupon-input"
            className="block text-xs font-semibold uppercase tracking-wider text-roast mb-2.5"
          >
            Have a code?
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="manual-coupon-input"
              type="text"
              value={manualCode}
              onChange={(e) => {
                setManualCode(e.target.value.toUpperCase())
                if (errorMsg) setErrorMsg(null)
              }}
              placeholder="e.g. POUR15 or BREW200"
              aria-invalid={Boolean(errorMsg)}
              aria-describedby={errorMsg ? 'manual-coupon-error' : 'manual-coupon-hint'}
              className="flex-1 h-12 px-4 rounded-2xl border border-stone-border bg-cream font-mono text-sm uppercase tracking-wider text-espresso placeholder:text-muted/70 placeholder:normal-case placeholder:tracking-normal"
            />
            <button
              type="submit"
              className="h-12 px-7 rounded-2xl bg-espresso text-paper text-sm font-semibold hover:bg-terracotta transition-colors cursor-pointer shrink-0"
            >
              Apply code
            </button>
          </div>

          {errorMsg ? (
            <p
              id="manual-coupon-error"
              role="alert"
              className="mt-2.5 text-xs font-semibold text-terracotta-dark"
            >
              {errorMsg}
            </p>
          ) : (
            <p id="manual-coupon-hint" className="mt-2 text-xs text-muted">
              Tip: try entering <span className="font-mono text-roast">MONSOON25</span> to see how expired codes are handled.
            </p>
          )}
        </form>
      </section>

      {bag.length === 0 && (
        <div className="rounded-2xl bg-amber-soft border border-amber-warm/25 px-4 py-3 flex items-center justify-between gap-3 flex-wrap text-xs">
          <span className="text-espresso font-medium">
            Your bag is empty — browse products to unlock offers below.
          </span>
          <Link to="/" className="font-semibold text-terracotta-dark underline underline-offset-2">
            Go to catalogue
          </Link>
        </div>
      )}

      {/* Available section */}
      {available.length > 0 && (
        <section className="space-y-3" aria-label="Available coupons">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-sage" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-espresso">
              Available for your bag ({available.length})
            </h2>
          </div>
          <div className="space-y-3">
            {available.map(({ coupon, eval: ev }) =>
              renderCouponCard(coupon, true, ev.discount, 0),
            )}
          </div>
        </section>
      )}

      {/* Unavailable section */}
      {unavailable.length > 0 && (
        <section className="space-y-3" aria-label="Unavailable coupons">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-muted" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-roast">
              More offers ({unavailable.length})
            </h2>
          </div>
          <div className="space-y-3">
            {unavailable.map(({ coupon, eval: ev }) =>
              renderCouponCard(coupon, false, 0, ev.shortfall),
            )}
          </div>
        </section>
      )}
    </div>
  )
}
