import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { INITIAL_ADDRESSES } from '../data/checkout'
import { COUPONS } from '../data/coupons'
import { PRODUCTS } from '../data/products'
import type {
  Address,
  BagItem,
  BagTotals,
  Coupon,
  OrderRecord,
  PaymentFailure,
  PaymentMethodId,
  ToastMessage,
} from '../types/store'
import { calculateBagTotals, evaluateCoupon } from '../utils/pricing'

const STORAGE_KEY = 'karu-store-v1'

interface PersistedState {
  bag: BagItem[]
  wishlist: string[]
  appliedCouponCode: string | null
  addresses: Address[]
  selectedAddressId: string | null
  lastPaymentMethod: PaymentMethodId
  selectedSlotId: string
  lastOrder: OrderRecord | null
}

function loadInitialState(): PersistedState {
  const fallback: PersistedState = {
    bag: [],
    wishlist: [],
    appliedCouponCode: null,
    addresses: INITIAL_ADDRESSES,
    selectedAddressId: INITIAL_ADDRESSES[0]?.id ?? null,
    lastPaymentMethod: 'upi',
    selectedSlotId: 'morning',
    lastOrder: null,
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<PersistedState>

    // Sanitize bag entries against current catalog so stale IDs never crash totals
    const validBag = Array.isArray(parsed.bag)
      ? parsed.bag.filter(
          (item) =>
            PRODUCTS.some((p) => p.id === item.productId) &&
            typeof item.quantity === 'number' &&
            item.quantity > 0,
        )
      : []

    const addresses =
      Array.isArray(parsed.addresses) && parsed.addresses.length > 0
        ? parsed.addresses
        : INITIAL_ADDRESSES

    const selectedAddressId = addresses.some((a) => a.id === parsed.selectedAddressId)
      ? (parsed.selectedAddressId as string)
      : addresses[0].id

    return {
      bag: validBag,
      wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist : [],
      appliedCouponCode:
        typeof parsed.appliedCouponCode === 'string' ? parsed.appliedCouponCode : null,
      addresses,
      selectedAddressId,
      lastPaymentMethod: parsed.lastPaymentMethod ?? 'upi',
      selectedSlotId: parsed.selectedSlotId ?? 'morning',
      lastOrder: parsed.lastOrder ?? null,
    }
  } catch {
    return fallback
  }
}

type Action =
  | { type: 'ADD_TO_BAG'; productId: string; variantId: string; quantity?: number }
  | { type: 'UPDATE_QTY'; productId: string; variantId: string; quantity: number }
  | { type: 'REMOVE_ITEM'; productId: string; variantId: string }
  | { type: 'RESTORE_ITEM'; item: BagItem }
  | { type: 'CHANGE_VARIANT'; productId: string; oldVariantId: string; newVariantId: string }
  | { type: 'CLEAR_BAG' }
  | { type: 'TOGGLE_WISHLIST'; productId: string }
  | { type: 'APPLY_COUPON'; code: string | null }
  | { type: 'ADD_ADDRESS'; address: Address }
  | { type: 'SELECT_ADDRESS'; id: string }
  | { type: 'SET_PAYMENT_METHOD'; method: PaymentMethodId }
  | { type: 'SET_DELIVERY_SLOT'; slotId: string }
  | { type: 'SET_LAST_ORDER'; order: OrderRecord | null }

function storeReducer(state: PersistedState, action: Action): PersistedState {
  switch (action.type) {
    case 'ADD_TO_BAG': {
      const qty = action.quantity ?? 1
      const existing = state.bag.find(
        (i) => i.productId === action.productId && i.variantId === action.variantId,
      )
      const bag = existing
        ? state.bag.map((i) =>
            i.productId === action.productId && i.variantId === action.variantId
              ? { ...i, quantity: Math.min(10, i.quantity + qty) }
              : i,
          )
        : [
            ...state.bag,
            {
              productId: action.productId,
              variantId: action.variantId,
              quantity: Math.min(10, qty),
              addedAt: Date.now(),
            },
          ]
      return { ...state, bag }
    }

    case 'UPDATE_QTY': {
      if (action.quantity <= 0) {
        return {
          ...state,
          bag: state.bag.filter(
            (i) => !(i.productId === action.productId && i.variantId === action.variantId),
          ),
        }
      }
      return {
        ...state,
        bag: state.bag.map((i) =>
          i.productId === action.productId && i.variantId === action.variantId
            ? { ...i, quantity: Math.min(10, action.quantity) }
            : i,
        ),
      }
    }

    case 'REMOVE_ITEM':
      return {
        ...state,
        bag: state.bag.filter(
          (i) => !(i.productId === action.productId && i.variantId === action.variantId),
        ),
      }

    case 'RESTORE_ITEM': {
      const exists = state.bag.find(
        (i) => i.productId === action.item.productId && i.variantId === action.item.variantId,
      )
      if (exists) {
        return {
          ...state,
          bag: state.bag.map((i) =>
            i.productId === action.item.productId && i.variantId === action.item.variantId
              ? { ...i, quantity: Math.min(10, i.quantity + action.item.quantity) }
              : i,
          ),
        }
      }
      return { ...state, bag: [...state.bag, action.item] }
    }

    case 'CHANGE_VARIANT': {
      if (action.oldVariantId === action.newVariantId) return state
      const current = state.bag.find(
        (i) => i.productId === action.productId && i.variantId === action.oldVariantId,
      )
      if (!current) return state

      const duplicate = state.bag.find(
        (i) => i.productId === action.productId && i.variantId === action.newVariantId,
      )

      if (duplicate) {
        // Merge quantities when switching to a variant already in the bag
        return {
          ...state,
          bag: state.bag
            .filter(
              (i) => !(i.productId === action.productId && i.variantId === action.oldVariantId),
            )
            .map((i) =>
              i.productId === action.productId && i.variantId === action.newVariantId
                ? { ...i, quantity: Math.min(10, i.quantity + current.quantity) }
                : i,
            ),
        }
      }

      return {
        ...state,
        bag: state.bag.map((i) =>
          i.productId === action.productId && i.variantId === action.oldVariantId
            ? { ...i, variantId: action.newVariantId }
            : i,
        ),
      }
    }

    case 'CLEAR_BAG':
      return { ...state, bag: [], appliedCouponCode: null }

    case 'TOGGLE_WISHLIST': {
      const exists = state.wishlist.includes(action.productId)
      return {
        ...state,
        wishlist: exists
          ? state.wishlist.filter((id) => id !== action.productId)
          : [...state.wishlist, action.productId],
      }
    }

    case 'APPLY_COUPON':
      return { ...state, appliedCouponCode: action.code }

    case 'ADD_ADDRESS': {
      const addresses = [action.address, ...state.addresses]
      return { ...state, addresses, selectedAddressId: action.address.id }
    }

    case 'SELECT_ADDRESS':
      return { ...state, selectedAddressId: action.id }

    case 'SET_PAYMENT_METHOD':
      return { ...state, lastPaymentMethod: action.method }

    case 'SET_DELIVERY_SLOT':
      return { ...state, selectedSlotId: action.slotId }

    case 'SET_LAST_ORDER':
      return { ...state, lastOrder: action.order }

    default:
      return state
  }
}

interface StoreContextValue {
  bag: BagItem[]
  wishlist: string[]
  addresses: Address[]
  selectedAddress: Address | null
  lastPaymentMethod: PaymentMethodId
  selectedSlotId: string
  appliedCoupon: Coupon | null
  totals: BagTotals
  lastOrder: OrderRecord | null
  paymentFailure: PaymentFailure | null
  toasts: ToastMessage[]
  wishlistOpen: boolean
  setWishlistOpen: (open: boolean) => void
  bagBumpKey: number
  addToBag: (productId: string, variantId: string, quantity?: number) => void
  updateQty: (productId: string, variantId: string, quantity: number) => void
  removeItem: (productId: string, variantId: string, options?: { silent?: boolean }) => void
  changeVariant: (productId: string, oldVariantId: string, newVariantId: string) => void
  moveToWishlist: (productId: string, variantId: string) => void
  clearBag: () => void
  toggleWishlist: (productId: string) => void
  applyCoupon: (code: string) => void
  removeCoupon: (silent?: boolean) => void
  addAddress: (address: Omit<Address, 'id'>) => Address
  selectAddress: (id: string) => void
  setPaymentMethod: (method: PaymentMethodId) => void
  setDeliverySlot: (slotId: string) => void
  completeOrder: (order: OrderRecord) => void
  setPaymentFailure: (failure: PaymentFailure | null) => void
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void
  dismissToast: (id: string) => void
}

const StoreContext = createContext<StoreContextValue | null>(null)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(storeReducer, undefined, loadInitialState)
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const [wishlistOpen, setWishlistOpen] = useState(false)
  const [bagBumpKey, setBagBumpKey] = useState(0)
  const [paymentFailure, setPaymentFailure] = useState<PaymentFailure | null>(null)
  const toastTimers = useRef<Map<string, number>>(new Map())

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore storage quota errors in restricted browsing modes
    }
  }, [state])

  const dismissToast = useCallback((id: string) => {
    const timer = toastTimers.current.get(id)
    if (timer) {
      window.clearTimeout(timer)
      toastTimers.current.delete(id)
    }
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
      const duration = toast.durationMs ?? 3800
      setToasts((prev) => [...prev.slice(-2), { ...toast, id }])
      const timer = window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
        toastTimers.current.delete(id)
      }, duration)
      toastTimers.current.set(id, timer)
    },
    [],
  )

  useEffect(() => {
    const timers = toastTimers.current
    return () => {
      timers.forEach((t) => window.clearTimeout(t))
      timers.clear()
    }
  }, [])

  const rawCoupon = useMemo(
    () => COUPONS.find((c) => c.code === state.appliedCouponCode) ?? null,
    [state.appliedCouponCode],
  )

  const totals = useMemo(
    () => calculateBagTotals(state.bag, PRODUCTS, rawCoupon),
    [state.bag, rawCoupon],
  )

  // Drop applied coupon automatically if cart subtotal dips below its min order
  useEffect(() => {
    if (!rawCoupon || state.bag.length === 0) return
    const check = evaluateCoupon(rawCoupon, totals.subtotal)
    if (!check.eligible) {
      dispatch({ type: 'APPLY_COUPON', code: null })
      pushToast({
        message: `${rawCoupon.code} removed — min. order of ₹${rawCoupon.minOrder.toLocaleString('en-IN')} is no longer met.`,
        tone: 'warning',
        durationMs: 4500,
      })
    }
  }, [rawCoupon, totals.subtotal, state.bag.length, pushToast])

  // Also clear coupon if the bag becomes empty
  useEffect(() => {
    if (state.bag.length === 0 && state.appliedCouponCode) {
      dispatch({ type: 'APPLY_COUPON', code: null })
    }
  }, [state.bag.length, state.appliedCouponCode])

  const selectedAddress = useMemo(
    () => state.addresses.find((a) => a.id === state.selectedAddressId) ?? state.addresses[0] ?? null,
    [state.addresses, state.selectedAddressId],
  )

  const addToBag = useCallback(
    (productId: string, variantId: string, quantity = 1) => {
      const product = PRODUCTS.find((p) => p.id === productId)
      const variant = product?.variants.find((v) => v.id === variantId)
      dispatch({ type: 'ADD_TO_BAG', productId, variantId, quantity })
      setBagBumpKey((k) => k + 1)
      if (product) {
        pushToast({
          message: `Added ${product.name}${variant ? ` (${variant.label})` : ''} to bag`,
          tone: 'success',
          durationMs: 2600,
        })
      }
    },
    [pushToast],
  )

  const updateQty = useCallback((productId: string, variantId: string, quantity: number) => {
    dispatch({ type: 'UPDATE_QTY', productId, variantId, quantity })
  }, [])

  const removeItem = useCallback(
    (productId: string, variantId: string, options?: { silent?: boolean }) => {
      const existing = state.bag.find(
        (i) => i.productId === productId && i.variantId === variantId,
      )
      const product = PRODUCTS.find((p) => p.id === productId)
      dispatch({ type: 'REMOVE_ITEM', productId, variantId })

      if (!options?.silent && existing && product) {
        pushToast({
          message: `Removed ${product.name} from bag`,
          actionLabel: 'Undo',
          onAction: () => dispatch({ type: 'RESTORE_ITEM', item: existing }),
          durationMs: 5000,
        })
      }
    },
    [state.bag, pushToast],
  )

  const changeVariant = useCallback(
    (productId: string, oldVariantId: string, newVariantId: string) => {
      const hadDuplicate = state.bag.some(
        (i) => i.productId === productId && i.variantId === newVariantId,
      )
      dispatch({ type: 'CHANGE_VARIANT', productId, oldVariantId, newVariantId })
      if (hadDuplicate && oldVariantId !== newVariantId) {
        pushToast({
          message: 'Merged with the matching item already in your bag',
          tone: 'default',
          durationMs: 2800,
        })
      }
    },
    [state.bag, pushToast],
  )

  const toggleWishlist = useCallback(
    (productId: string) => {
      const product = PRODUCTS.find((p) => p.id === productId)
      const alreadySaved = state.wishlist.includes(productId)
      dispatch({ type: 'TOGGLE_WISHLIST', productId })
      if (product) {
        pushToast({
          message: alreadySaved
            ? `Removed ${product.name} from wishlist`
            : `Saved ${product.name} to wishlist`,
          durationMs: 2200,
        })
      }
    },
    [state.wishlist, pushToast],
  )

  const moveToWishlist = useCallback(
    (productId: string, variantId: string) => {
      const product = PRODUCTS.find((p) => p.id === productId)
      if (!state.wishlist.includes(productId)) {
        dispatch({ type: 'TOGGLE_WISHLIST', productId })
      }
      dispatch({ type: 'REMOVE_ITEM', productId, variantId })
      if (product) {
        pushToast({
          message: `Moved ${product.name} to wishlist`,
          tone: 'success',
          durationMs: 2800,
        })
      }
    },
    [state.wishlist, pushToast],
  )

  const clearBag = useCallback(() => {
    dispatch({ type: 'CLEAR_BAG' })
  }, [])

  const applyCoupon = useCallback(
    (code: string) => {
      dispatch({ type: 'APPLY_COUPON', code })
      pushToast({
        message: `Coupon ${code} applied`,
        tone: 'success',
        durationMs: 2600,
      })
    },
    [pushToast],
  )

  const removeCoupon = useCallback(
    (silent = false) => {
      const code = state.appliedCouponCode
      dispatch({ type: 'APPLY_COUPON', code: null })
      if (!silent && code) {
        pushToast({ message: `Removed coupon ${code}`, durationMs: 2200 })
      }
    },
    [state.appliedCouponCode, pushToast],
  )

  const addAddress = useCallback(
    (draft: Omit<Address, 'id'>): Address => {
      const address: Address = {
        ...draft,
        id: `addr-${Date.now()}`,
      }
      dispatch({ type: 'ADD_ADDRESS', address })
      pushToast({ message: 'New delivery address saved', tone: 'success', durationMs: 2500 })
      return address
    },
    [pushToast],
  )

  const selectAddress = useCallback((id: string) => {
    dispatch({ type: 'SELECT_ADDRESS', id })
  }, [])

  const setPaymentMethod = useCallback((method: PaymentMethodId) => {
    dispatch({ type: 'SET_PAYMENT_METHOD', method })
  }, [])

  const setDeliverySlot = useCallback((slotId: string) => {
    dispatch({ type: 'SET_DELIVERY_SLOT', slotId })
  }, [])

  const completeOrder = useCallback((order: OrderRecord) => {
    setPaymentFailure(null)
    dispatch({ type: 'SET_LAST_ORDER', order })
  }, [])

  const value: StoreContextValue = {
    bag: state.bag,
    wishlist: state.wishlist,
    addresses: state.addresses,
    selectedAddress,
    lastPaymentMethod: state.lastPaymentMethod,
    selectedSlotId: state.selectedSlotId,
    appliedCoupon: totals.appliedCoupon,
    totals,
    lastOrder: state.lastOrder,
    paymentFailure,
    toasts,
    wishlistOpen,
    setWishlistOpen,
    bagBumpKey,
    addToBag,
    updateQty,
    removeItem,
    changeVariant,
    moveToWishlist,
    clearBag,
    toggleWishlist,
    applyCoupon,
    removeCoupon,
    addAddress,
    selectAddress,
    setPaymentMethod,
    setDeliverySlot,
    completeOrder,
    setPaymentFailure,
    pushToast,
    dismissToast,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
