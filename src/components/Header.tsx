import { Heart, ShoppingBag, ShieldCheck } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useStore } from '../store/StoreContext'
import { BrandLogo } from './BrandMarks'

export function Header() {
  const { totals, wishlist, bagBumpKey, setWishlistOpen } = useStore()
  const location = useLocation()
  const isCheckout = location.pathname === '/checkout'

  return (
    <header className="sticky top-0 z-30 border-b border-stone-border bg-cream/92 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 rounded-lg py-1 pr-2 hover:opacity-85 transition-opacity"
          aria-label="kāru. home"
        >
          <BrandLogo />
          <span className="hidden md:inline-block h-4 w-px bg-stone-border" aria-hidden="true" />
          <span className="hidden md:inline text-xs font-medium text-muted tracking-wide uppercase">
            Small-batch coffee & craft ware
          </span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          {isCheckout ? (
            <div className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-sage bg-sage-soft px-3 py-1.5 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Mocked safe checkout</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              className="relative inline-flex items-center justify-center min-w-[44px] h-11 px-2.5 sm:px-3 gap-1.5 rounded-full border border-stone-border bg-paper text-espresso hover:border-espresso/40 transition-colors cursor-pointer"
              aria-label={`Open wishlist (${wishlist.length} saved items)`}
            >
              <Heart
                className={`w-[18px] h-[18px] ${
                  wishlist.length > 0 ? 'fill-terracotta text-terracotta' : 'text-roast'
                }`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline text-sm font-medium">Saved</span>
              {wishlist.length > 0 && (
                <span className="tabular-nums text-[11px] font-semibold bg-terracotta-soft text-terracotta-dark px-1.5 py-0.5 rounded-full leading-none">
                  {wishlist.length}
                </span>
              )}
            </button>
          )}

          <Link
            to="/bag"
            className={`relative inline-flex items-center justify-center min-w-[44px] h-11 px-3 sm:px-4 gap-2 rounded-full transition-colors ${
              location.pathname === '/bag'
                ? 'bg-espresso text-paper'
                : 'bg-espresso text-paper hover:bg-roast'
            }`}
            aria-label={`Shopping bag with ${totals.itemCount} ${
              totals.itemCount === 1 ? 'item' : 'items'
            }`}
          >
            <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
            <span className="hidden sm:inline text-sm font-medium">Bag</span>
            <span
              key={bagBumpKey}
              className={`tabular-nums inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full text-xs font-bold leading-none ${
                totals.itemCount > 0
                  ? 'bg-terracotta text-white animate-badge-pop'
                  : 'bg-paper/20 text-paper'
              }`}
              aria-live="polite"
            >
              {totals.itemCount}
            </span>
          </Link>
        </div>
      </div>
    </header>
  )
}
