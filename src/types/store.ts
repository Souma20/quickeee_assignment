export type Category = 'All' | 'Beans' | 'Pour-Over' | 'Drinkware' | 'Equipment' | 'Accessories'

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'discount-desc'

export interface ProductVariant {
  id: string
  label: string
  sublabel?: string
  swatchHex?: string
  priceDelta?: number
}

export interface Product {
  id: string
  slug: string
  brand: string
  name: string
  category: Exclude<Category, 'All'>
  price: number
  mrp: number
  image: string
  altLabel: string
  description: string
  meta: string
  variantType: 'Grind & Size' | 'Finish' | 'Capacity' | 'Edition'
  variants: ProductVariant[]
  badge?: string
  rating: number
  reviewCount: number
  inStock: boolean
}

export interface BagItem {
  productId: string
  variantId: string
  quantity: number
  addedAt: number
}

export type CouponType = 'flat' | 'percent'

export interface Coupon {
  code: string
  title: string
  description: string
  type: CouponType
  value: number // flat rupee off, OR percentage 1-100
  maxDiscount?: number // used for percent coupons
  minOrder: number
  expiryDate: string // ISO date string YYYY-MM-DD
  terms: string[]
  isActive?: boolean // false lets us gracefully validate expired demo codes
}

export interface BagTotals {
  itemCount: number
  totalMrp: number
  productDiscount: number
  subtotal: number // after product discount, before coupon
  couponDiscount: number
  deliveryFee: number
  amountToFreeDelivery: number
  freeDeliveryProgress: number // 0..100
  amountPayable: number
  totalSavings: number // productDiscount + couponDiscount + (free delivery saved ₹49 if unlocked)
  appliedCoupon: Coupon | null
}

export interface CouponEvaluation {
  eligible: boolean
  discount: number
  shortfall: number
  reason?: string
}

export interface Address {
  id: string
  label: 'Home' | 'Work' | 'Other'
  name: string
  phone: string
  line1: string
  line2?: string
  city: string
  state: string
  pincode: string
  isDefault?: boolean
}

export type PaymentMethodId = 'upi' | 'card' | 'netbanking' | 'cod'

export type UpiApp = 'Google Pay' | 'PhonePe' | 'Paytm'

export type CardNetwork = 'Visa' | 'Mastercard' | 'RuPay' | 'Unknown'

export interface SavedCard {
  id: string
  bank: string
  network: Exclude<CardNetwork, 'Unknown'>
  last4: string
  expiry: string
  holderName: string
}

export interface BankOption {
  code: string
  name: string
  shortName: string
  popular?: boolean
  accent: string
}

export interface DeliverySlot {
  id: string
  label: string
  window: string
  etaOffsetDays: number
  badge?: string
}

export interface OrderRecord {
  orderId: string
  placedAt: string // ISO timestamp
  estimatedDeliveryDate: string // ISO date
  deliverySlotLabel: string
  items: Array<{
    productId: string
    brand: string
    name: string
    image: string
    variantLabel: string
    price: number
    mrp: number
    quantity: number
  }>
  address: Address
  paymentMethod: PaymentMethodId
  paymentSummary: string // e.g., "UPI · souma@okaxis"
  totals: BagTotals
}

export interface PaymentFailure {
  methodLabel: string
  reason: string
  suggestion: string
}

export interface ToastMessage {
  id: string
  message: string
  tone?: 'default' | 'success' | 'warning' | 'error'
  actionLabel?: string
  onAction?: () => void
  durationMs?: number
}
