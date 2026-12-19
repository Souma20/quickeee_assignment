import { Heart, ShoppingBag, Trash2, X } from 'lucide-react'
import { useEffect } from 'react'
import { PRODUCTS } from '../data/products'
import { useStore } from '../store/StoreContext'
import { formatINR } from '../utils/format'

export function WishlistDrawer() {
  const { wishlist, wishlistOpen, setWishlistOpen, toggleWishlist, addToBag } = useStore()

  useEffect(() => {
    if (!wishlistOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setWishlistOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [wishlistOpen, setWishlistOpen])

  if (!wishlistOpen) return null

  const savedProducts = wishlist
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Saved wishlist"
    >
      <div
        className="absolute inset-0 bg-espresso/40 backdrop-blur-[2px]"
        onClick={() => setWishlistOpen(false)}
        aria-hidden="true"
      />
      <aside className="relative z-10 w-full max-w-md bg-paper h-full shadow-2xl border-l border-stone-border flex flex-col animate-slide-in-right">
        <div className="flex items-center justify-between px-5 h-16 border-b border-stone-border">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 fill-terracotta text-terracotta" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-espresso">
              Saved ({savedProducts.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setWishlistOpen(false)}
            aria-label="Close wishlist"
            className="w-10 h-10 rounded-full hover:bg-linen flex items-center justify-center text-espresso cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {savedProducts.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="w-12 h-12 rounded-2xl bg-linen flex items-center justify-center mx-auto mb-4 text-muted">
                <Heart className="w-6 h-6" aria-hidden="true" />
              </div>
              <p className="font-display text-lg font-semibold text-espresso">Nothing saved yet</p>
              <p className="text-sm text-muted mt-1">
                Tap the heart on any item to keep it handy for later.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {savedProducts.map((product) => (
                <li
                  key={product.id}
                  className="flex gap-3 p-3 rounded-2xl bg-cream border border-stone-border"
                >
                  <img
                    src={product.image}
                    alt={product.altLabel}
                    className="w-18 h-22 object-cover rounded-xl bg-linen shrink-0"
                  />
                  <div className="min-w-0 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-muted font-medium">
                        {product.brand}
                      </p>
                      <p className="text-sm font-semibold text-espresso truncate">{product.name}</p>
                      <p className="text-sm font-bold text-espresso tabular-nums mt-0.5">
                        {formatINR(product.price)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => {
                          addToBag(product.id, product.variants[0].id, 1)
                          toggleWishlist(product.id)
                        }}
                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-espresso text-paper text-xs font-semibold hover:bg-roast transition-colors cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                        Move to bag
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        aria-label={`Remove ${product.name} from wishlist`}
                        className="w-8 h-8 rounded-full border border-stone-border flex items-center justify-center text-muted hover:text-terracotta hover:border-terracotta/40 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  )
}
