import type { BagItem, BagTotals, Coupon, CouponEvaluation, Product, ProductVariant } from '../types/store'

/**
 * Delivery rules (from brief):
 * Free delivery strictly ABOVE ₹999 (i.e. ₹1,000+), otherwise ₹49.
 */
export const FREE_DELIVERY_THRESHOLD = 999
export const DELIVERY_FEE = 49
export const COD_MAX_AMOUNT = 5000 // strictly under ₹5,000

export function getUnitPrice(product: Product, variant?: ProductVariant): number {
  return product.price + (variant?.priceDelta ?? 0)
}

export function getUnitMrp(product: Product, variant?: ProductVariant): number {
  // Keep MRP delta proportional so discount % stays authentic
  const delta = variant?.priceDelta ?? 0
  return product.mrp + delta
}

export function evaluateCoupon(coupon: Coupon, subtotal: number): CouponEvaluation {
  if (coupon.isActive === false) {
    return {
      eligible: false,
      discount: 0,
      shortfall: 0,
      reason: `Expired on ${coupon.expiryDate}`,
    }
  }

  // Check calendar expiry against today (end of expiry date local time)
  const expiryEnd = new Date(`${coupon.expiryDate}T23:59:59`)
  if (Number.isFinite(expiryEnd.getTime()) && Date.now() > expiryEnd.getTime()) {
    return {
      eligible: false,
      discount: 0,
      shortfall: 0,
      reason: `Expired on ${coupon.expiryDate}`,
    }
  }

  if (subtotal < coupon.minOrder) {
    const shortfall = Math.max(0, Math.ceil(coupon.minOrder - subtotal))
    return {
      eligible: false,
      discount: 0,
      shortfall,
      reason: `Add ₹${shortfall.toLocaleString('en-IN')} more to unlock`,
    }
  }

  let discount = 0
  if (coupon.type === 'flat') {
    discount = coupon.value
  } else {
    const rawPercent = Math.round((subtotal * coupon.value) / 100)
    discount = coupon.maxDiscount ? Math.min(rawPercent, coupon.maxDiscount) : rawPercent
  }

  // Never discount more than the subtotal itself
  discount = Math.min(discount, Math.max(0, subtotal))

  return {
    eligible: true,
    discount,
    shortfall: 0,
  }
}

export function getBestCoupon(coupons: Coupon[], subtotal: number): Coupon | null {
  let best: Coupon | null = null
  let bestDiscount = 0

  for (const coupon of coupons) {
    if (coupon.isActive === false) continue
    const result = evaluateCoupon(coupon, subtotal)
    if (result.eligible && result.discount > bestDiscount) {
      bestDiscount = result.discount
      best = coupon
    }
  }

  return best
}

/**
 * Single source of truth for pricing totals across Listing, Bag, Coupons, Checkout, and Success.
 */
export function calculateBagTotals(
  bag: BagItem[],
  products: Product[],
  appliedCoupon: Coupon | null,
): BagTotals {
  let itemCount = 0
  let totalMrp = 0
  let subtotal = 0

  for (const entry of bag) {
    const product = products.find((p) => p.id === entry.productId)
    if (!product) continue
    const variant = product.variants.find((v) => v.id === entry.variantId) ?? product.variants[0]
    const qty = Math.max(0, entry.quantity)

    itemCount += qty
    totalMrp += getUnitMrp(product, variant) * qty
    subtotal += getUnitPrice(product, variant) * qty
  }

  const productDiscount = Math.max(0, totalMrp - subtotal)

  let validCoupon: Coupon | null = null
  let couponDiscount = 0

  if (appliedCoupon && subtotal > 0) {
    const evaluation = evaluateCoupon(appliedCoupon, subtotal)
    if (evaluation.eligible) {
      validCoupon = appliedCoupon
      couponDiscount = evaluation.discount
    }
  }

  const isFreeDelivery = subtotal === 0 || subtotal > FREE_DELIVERY_THRESHOLD
  const deliveryFee = isFreeDelivery ? 0 : DELIVERY_FEE
  const amountToFreeDelivery = isFreeDelivery
    ? 0
    : FREE_DELIVERY_THRESHOLD + 1 - subtotal
  const freeDeliveryProgress =
    subtotal === 0
      ? 0
      : Math.min(100, Math.round((subtotal / (FREE_DELIVERY_THRESHOLD + 1)) * 100))

  const amountPayable = Math.max(0, subtotal - couponDiscount + deliveryFee)
  const deliverySavings = subtotal > FREE_DELIVERY_THRESHOLD ? DELIVERY_FEE : 0
  const totalSavings = productDiscount + couponDiscount + deliverySavings

  return {
    itemCount,
    totalMrp,
    productDiscount,
    subtotal,
    couponDiscount,
    deliveryFee,
    amountToFreeDelivery,
    freeDeliveryProgress,
    amountPayable,
    totalSavings,
    appliedCoupon: validCoupon,
  }
}
