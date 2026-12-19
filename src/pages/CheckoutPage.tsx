import {
  ArrowLeft,
  Banknote,
  Building2,
  ChevronDown,
  ChevronUp,
  Clock,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
  Smartphone,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AddressModal } from '../components/AddressModal'
import { CardNetworkBadge, UpiAppBadge } from '../components/BrandMarks'
import { EmptyState } from '../components/EmptyState'
import { OrderSummaryCard } from '../components/OrderSummaryCard'
import { StepProgress } from '../components/StepProgress'
import { BANKS, DELIVERY_SLOTS, SAVED_CARDS } from '../data/checkout'
import { PRODUCTS } from '../data/products'
import { useStore } from '../store/StoreContext'
import type { OrderRecord, PaymentMethodId, UpiApp } from '../types/store'
import { addDaysISO, formatINR, generateOrderId } from '../utils/format'
import { COD_MAX_AMOUNT, getUnitMrp, getUnitPrice } from '../utils/pricing'
import {
  detectCardNetwork,
  formatCardNumber,
  formatExpiry,
  isValidUpiId,
  stripDigits,
  validateCardName,
  validateCardNumber,
  validateCvv,
  validateExpiry,
} from '../utils/validation'

const UPI_APPS: UpiApp[] = ['Google Pay', 'PhonePe', 'Paytm']

export function CheckoutPage() {
  const navigate = useNavigate()
  const {
    bag,
    totals,
    selectedAddress,
    lastPaymentMethod,
    selectedSlotId,
    setPaymentMethod,
    setDeliverySlot,
    completeOrder,
    setPaymentFailure,
  } = useStore()

  const codAllowed = totals.amountPayable < COD_MAX_AMOUNT

  // If the user previously picked COD and the cart crossed ₹5,000, step back to UPI
  const [method, setMethod] = useState<PaymentMethodId>(() =>
    lastPaymentMethod === 'cod' && !codAllowed ? 'upi' : lastPaymentMethod,
  )

  useEffect(() => {
    if (method === 'cod' && !codAllowed) {
      setMethod('upi')
      setPaymentMethod('upi')
    }
  }, [method, codAllowed, setPaymentMethod])

  const [addressModalOpen, setAddressModalOpen] = useState(false)
  const [addressModalMode, setAddressModalMode] = useState<'list' | 'add'>('list')
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false)

  // UPI state
  const [selectedUpiApp, setSelectedUpiApp] = useState<UpiApp>('Google Pay')
  const [upiId, setUpiId] = useState('')
  const [upiTouched, setUpiTouched] = useState(false)

  // Card state (saved masked card vs new card)
  const [cardMode, setCardMode] = useState<'new' | string>('new')
  const [savedCardCvv, setSavedCardCvv] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvv, setCardCvv] = useState('')
  const [cardName, setCardName] = useState('')
  const [cardTouched, setCardTouched] = useState<Record<string, boolean>>({})

  // Net banking state
  const [selectedBankCode, setSelectedBankCode] = useState('HDFC')

  // Double-tap submission guard
  const [processing, setProcessing] = useState(false)
  const submittingRef = useRef(false)
  const processingTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (processingTimerRef.current) {
        window.clearTimeout(processingTimerRef.current)
      }
    }
  }, [])

  const detectedNetwork = useMemo(() => detectCardNetwork(cardNumber), [cardNumber])
  const cardNumberError = validateCardNumber(cardNumber)
  const cardExpiryError = validateExpiry(cardExpiry)
  const cardCvvError = validateCvv(cardCvv)
  const cardNameError = validateCardName(cardName)
  const savedCvvError = validateCvv(savedCardCvv)
  const upiValid = isValidUpiId(upiId)

  const selectedBank = BANKS.find((b) => b.code === selectedBankCode) ?? null
  const popularBanks = BANKS.filter((b) => b.popular)
  const activeSlot = DELIVERY_SLOTS.find((s) => s.id === selectedSlotId) ?? DELIVERY_SLOTS[0]

  const isPaymentValid = useMemo(() => {
    if (!selectedAddress || bag.length === 0) return false

    if (method === 'upi') {
      return upiValid
    }

    if (method === 'card') {
      if (cardMode === 'new') {
        return !cardNumberError && !cardExpiryError && !cardCvvError && !cardNameError
      }
      return !savedCvvError
    }

    if (method === 'netbanking') {
      return Boolean(selectedBank)
    }

    if (method === 'cod') {
      return codAllowed
    }

    return false
  }, [
    selectedAddress,
    bag.length,
    method,
    upiValid,
    cardMode,
    cardNumberError,
    cardExpiryError,
    cardCvvError,
    cardNameError,
    savedCvvError,
    selectedBank,
    codAllowed,
  ])

  const selectMethod = (next: PaymentMethodId) => {
    if (next === 'cod' && !codAllowed) return
    setMethod(next)
    setPaymentMethod(next)
  }

  const getPaymentSummary = (): string => {
    if (method === 'upi') {
      return `UPI (${selectedUpiApp}) · ${upiId.trim().toLowerCase()}`
    }
    if (method === 'card') {
      if (cardMode === 'new') {
        const digits = stripDigits(cardNumber)
        const net = detectedNetwork === 'Unknown' ? 'Card' : detectedNetwork
        return `${net} •••• ${digits.slice(-4)}`
      }
      const saved = SAVED_CARDS.find((c) => c.id === cardMode)
      return saved ? `${saved.network} •••• ${saved.last4}` : 'Card'
    }
    if (method === 'netbanking') {
      return `Net Banking · ${selectedBank?.name ?? 'Bank'}`
    }
    return 'Cash on Delivery'
  }

  const handlePay = () => {
    if (!isPaymentValid || submittingRef.current || !selectedAddress) return

    submittingRef.current = true
    setProcessing(true)

    // Mock processing delay so the button/overlay state is genuinely visible
    processingTimerRef.current = window.setTimeout(() => {
      const normalizedUpi = upiId.trim().toLowerCase()
      const cardDigits = stripDigits(cardNumber)

      // Nice-to-have mock failure triggers for reviewer testing
      if (method === 'upi' && normalizedUpi === 'fail@upi') {
        setPaymentFailure({
          methodLabel: `UPI · ${normalizedUpi}`,
          reason: 'Your UPI app declined the collect request before completion.',
          suggestion: 'Retry with another UPI ID (e.g. souma@okaxis) or switch to Card / Net Banking.',
        })
        submittingRef.current = false
        setProcessing(false)
        navigate('/success')
        return
      }

      if (method === 'card' && cardMode === 'new' && cardDigits.endsWith('0000')) {
        setPaymentFailure({
          methodLabel: `Card •••• 0000`,
          reason: 'The issuing bank declined this simulated card transaction.',
          suggestion: 'Use any other 16-digit mock card number or pick another payment method.',
        })
        submittingRef.current = false
        setProcessing(false)
        navigate('/success')
        return
      }

      const orderItems = bag
        .map((entry) => {
          const product = PRODUCTS.find((p) => p.id === entry.productId)
          if (!product) return null
          const variant =
            product.variants.find((v) => v.id === entry.variantId) ?? product.variants[0]
          return {
            productId: product.id,
            brand: product.brand,
            name: product.name,
            image: product.image,
            variantLabel: variant.label,
            price: getUnitPrice(product, variant),
            mrp: getUnitMrp(product, variant),
            quantity: entry.quantity,
          }
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x))

      const order: OrderRecord = {
        orderId: generateOrderId(),
        placedAt: new Date().toISOString(),
        estimatedDeliveryDate: addDaysISO(activeSlot.etaOffsetDays),
        deliverySlotLabel: `${activeSlot.label} (${activeSlot.window})`,
        items: orderItems,
        address: selectedAddress,
        paymentMethod: method,
        paymentSummary: getPaymentSummary(),
        totals: { ...totals },
      }

      completeOrder(order)
      submittingRef.current = false
      setProcessing(false)
      navigate('/success')
    }, 1500)
  }

  if (bag.length === 0) {
    return (
      <div className="space-y-6">
        <StepProgress current={4} />
        <EmptyState
          icon={Lock}
          title="Nothing to check out yet"
          description="Your bag is currently empty. Add something you like before heading to checkout."
          actionLabel="Browse catalogue"
          actionTo="/"
        />
      </div>
    )
  }

  const payButtonLabel = processing
    ? 'Processing payment…'
    : method === 'cod'
      ? `Place COD order · ${formatINR(totals.amountPayable)}`
      : `Pay ${formatINR(totals.amountPayable)}`

  return (
    <div className="space-y-6 pb-28 lg:pb-4">
      <div className="flex flex-col gap-3">
        <StepProgress current={4} />
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-espresso">
              Checkout
            </h1>
            <p className="text-sm text-muted mt-1">
              Calm, clear, and fully mocked — no real payment is ever processed.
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: Address, Slot, Payment methods */}
        <div className="lg:col-span-7 space-y-5">
          {/* 1. Delivery address */}
          <section className="rounded-3xl border border-stone-border bg-paper p-5" aria-label="Delivery address">
            <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-stone-border flex-wrap">
              <div className="flex items-center gap-2 min-w-0">
                <MapPin className="w-4 h-4 text-terracotta shrink-0" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-espresso whitespace-nowrap">
                  Delivery address
                </h2>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setAddressModalMode('list')
                    setAddressModalOpen(true)
                  }}
                  className="h-8 px-3 rounded-full border border-stone-border text-xs font-semibold text-espresso hover:border-espresso/40 cursor-pointer whitespace-nowrap shrink-0"
                >
                  Change
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAddressModalMode('add')
                    setAddressModalOpen(true)
                  }}
                  className="h-8 px-3 rounded-full bg-cream border border-stone-border text-xs font-semibold text-espresso hover:border-espresso/40 cursor-pointer whitespace-nowrap shrink-0"
                >
                  + Add new
                </button>
              </div>
            </div>

            {selectedAddress && (
              <div className="pt-3.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-sm text-espresso">{selectedAddress.name}</span>
                  <span className="text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-linen text-roast">
                    {selectedAddress.label}
                  </span>
                </div>
                <p className="text-sm text-roast mt-1 leading-relaxed">
                  {selectedAddress.line1}
                  {selectedAddress.line2 ? `, ${selectedAddress.line2}` : ''}
                </p>
                <p className="text-xs text-muted mt-0.5">
                  {selectedAddress.city}, {selectedAddress.state} — {selectedAddress.pincode} · +91{' '}
                  <span className="font-mono">{selectedAddress.phone}</span>
                </p>
              </div>
            )}
          </section>

          {/* 2. Delivery slot picker */}
          <section className="rounded-3xl border border-stone-border bg-paper p-5" aria-label="Preferred delivery window">
            <div className="flex items-center gap-2 pb-3.5 border-b border-stone-border">
              <Clock className="w-4 h-4 text-roast" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-espresso">Preferred delivery window</h2>
            </div>

            <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2.5" role="radiogroup" aria-label="Delivery slot">
              {DELIVERY_SLOTS.map((slot) => {
                const active = slot.id === activeSlot.id
                return (
                  <button
                    key={slot.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setDeliverySlot(slot.id)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'border-espresso bg-cream shadow-xs'
                        : 'border-stone-border bg-white hover:border-espresso/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-espresso">{slot.label}</span>
                      {slot.badge && (
                        <span className="text-[10px] font-semibold text-sage bg-sage-soft px-1.5 py-0.5 rounded">
                          {slot.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted mt-1">{slot.window}</p>
                    <p className="text-[11px] font-medium text-roast mt-1">
                      In {slot.etaOffsetDays} days
                    </p>
                  </button>
                )
              })}
            </div>
          </section>

          {/* 3. Payment methods */}
          <section className="rounded-3xl border border-stone-border bg-paper p-5" aria-label="Payment method">
            <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-stone-border flex-wrap">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-sage" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-espresso">Payment method</h2>
              </div>
              <span className="text-[11px] font-medium text-muted">
                Mocked gateway · no real charge
              </span>
            </div>

            <div className="mt-4 space-y-3" role="radiogroup" aria-label="Choose payment method">
              {/* UPI */}
              <div
                className={`rounded-2xl border transition-all overflow-hidden ${
                  method === 'upi'
                    ? 'border-espresso bg-cream/60'
                    : 'border-stone-border bg-white hover:border-espresso/30'
                }`}
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={method === 'upi'}
                  onClick={() => selectMethod('upi')}
                  className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        method === 'upi' ? 'border-espresso' : 'border-stone-border'
                      }`}
                      aria-hidden="true"
                    >
                      {method === 'upi' && <span className="w-2 h-2 rounded-full bg-espresso" />}
                    </span>
                    <Smartphone className="w-4.5 h-4.5 text-roast shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-bold text-espresso">UPI</p>
                      <p className="text-xs text-muted">Google Pay, PhonePe, Paytm or any UPI ID</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-sage bg-sage-soft px-2 py-0.5 rounded-full">
                    Instant
                  </span>
                </button>

                {method === 'upi' && (
                  <div className="px-4 pb-4 pt-1 border-t border-stone-border/60 space-y-3.5">
                    <div className="grid grid-cols-3 gap-2 pt-2">
                      {UPI_APPS.map((app) => {
                        const isApp = selectedUpiApp === app
                        return (
                          <button
                            key={app}
                            type="button"
                            onClick={() => {
                              setSelectedUpiApp(app)
                              if (!upiId) {
                                const handle =
                                  app === 'Google Pay'
                                    ? 'souma@okaxis'
                                    : app === 'PhonePe'
                                      ? 'souma@ybl'
                                      : 'souma@paytm'
                                setUpiId(handle)
                              }
                            }}
                            className={`flex flex-col items-center gap-1.5 py-2.5 px-1 sm:px-2 rounded-xl border text-[11px] sm:text-xs font-medium transition-colors cursor-pointer ${
                              isApp
                                ? 'border-espresso bg-white text-espresso shadow-xs'
                                : 'border-stone-border bg-white/60 text-roast hover:border-espresso/40'
                            }`}
                          >
                            <UpiAppBadge app={app} />
                            <span className="whitespace-nowrap">{app === 'Google Pay' ? 'GPay' : app}</span>
                          </button>
                        )
                      })}
                    </div>

                    <div>
                      <label htmlFor="upi-id" className="block text-xs font-medium text-roast mb-1.5">
                        UPI ID
                      </label>
                      <input
                        id="upi-id"
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        onBlur={() => setUpiTouched(true)}
                        placeholder="name@okaxis"
                        autoCapitalize="none"
                        autoCorrect="off"
                        aria-invalid={upiTouched && !upiValid}
                        aria-describedby="upi-hint"
                        className="w-full h-11 px-3.5 rounded-xl border border-stone-border bg-white text-sm font-mono text-espresso placeholder:text-muted/65"
                      />
                      {upiTouched && !upiValid ? (
                        <p role="alert" className="text-xs font-medium text-terracotta-dark mt-1.5">
                          Enter a valid UPI ID like <span className="font-mono">souma@okaxis</span>.
                        </p>
                      ) : (
                        <p id="upi-hint" className="text-[11px] text-muted mt-1.5">
                          Tip: enter <span className="font-mono text-roast">fail@upi</span> to test the failure &amp; retry path.
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Card */}
              <div
                className={`rounded-2xl border transition-all overflow-hidden ${
                  method === 'card'
                    ? 'border-espresso bg-cream/60'
                    : 'border-stone-border bg-white hover:border-espresso/30'
                }`}
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={method === 'card'}
                  onClick={() => selectMethod('card')}
                  className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        method === 'card' ? 'border-espresso' : 'border-stone-border'
                      }`}
                      aria-hidden="true"
                    >
                      {method === 'card' && <span className="w-2 h-2 rounded-full bg-espresso" />}
                    </span>
                    <CreditCard className="w-4.5 h-4.5 text-roast shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-bold text-espresso">Credit or debit card</p>
                      <p className="text-xs text-muted">Visa, Mastercard &amp; RuPay supported</p>
                    </div>
                  </div>
                  <div className="hidden sm:flex items-center gap-1" aria-hidden="true">
                    <CardNetworkBadge network="Visa" />
                    <CardNetworkBadge network="RuPay" />
                  </div>
                </button>

                {method === 'card' && (
                  <div className="px-4 pb-4 pt-3 border-t border-stone-border/60 space-y-3.5">
                    <p className="text-[11px] text-amber-warm bg-amber-soft border border-amber-warm/20 rounded-lg px-3 py-1.5 font-medium">
                      Demo only — never enter real card details. Cards ending in 0000 simulate a bank decline.
                    </p>

                    {/* Saved masked cards */}
                    <div className="space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                        Saved mock cards
                      </p>
                      {SAVED_CARDS.map((card) => {
                        const active = cardMode === card.id
                        return (
                          <div
                            key={card.id}
                            className={`rounded-xl border p-3 transition-colors ${
                              active ? 'border-espresso bg-white' : 'border-stone-border bg-white/60'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setCardMode(card.id)
                                setSavedCardCvv('')
                              }}
                              className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <CardNetworkBadge network={card.network} />
                                <span className="text-xs sm:text-sm font-medium text-espresso truncate">
                                  {card.bank}{' '}
                                  <span className="font-mono">•••• {card.last4}</span>
                                </span>
                              </div>
                              <span className="text-[11px] text-muted font-mono shrink-0">
                                {card.expiry}
                              </span>
                            </button>

                            {active && (
                              <div className="mt-2.5 pt-2.5 border-t border-stone-border/60 flex items-center gap-3">
                                <label
                                  htmlFor={`saved-cvv-${card.id}`}
                                  className="text-xs font-medium text-roast"
                                >
                                  Confirm CVV
                                </label>
                                <input
                                  id={`saved-cvv-${card.id}`}
                                  type="password"
                                  inputMode="numeric"
                                  maxLength={4}
                                  value={savedCardCvv}
                                  onChange={(e) => setSavedCardCvv(stripDigits(e.target.value))}
                                  placeholder="•••"
                                  className="w-20 h-9 px-2.5 rounded-lg border border-stone-border bg-cream text-sm font-mono text-center"
                                />
                                {savedCardCvv && savedCvvError && (
                                  <span className="text-[11px] text-terracotta-dark">
                                    {savedCvvError}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        )
                      })}

                      <button
                        type="button"
                        onClick={() => setCardMode('new')}
                        className={`w-full rounded-xl border px-3 py-2.5 text-xs font-semibold text-left cursor-pointer transition-colors ${
                          cardMode === 'new'
                            ? 'border-espresso bg-white text-espresso'
                            : 'border-dashed border-stone-border text-roast hover:border-espresso/40'
                        }`}
                      >
                        + Enter a different card
                      </button>
                    </div>

                    {cardMode === 'new' && (
                      <div className="space-y-3 pt-1">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label htmlFor="card-number" className="text-xs font-medium text-roast">
                              Card number
                            </label>
                            <CardNetworkBadge network={detectedNetwork} />
                          </div>
                          <input
                            id="card-number"
                            type="text"
                            inputMode="numeric"
                            autoComplete="cc-number"
                            maxLength={19}
                            value={cardNumber}
                            onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                            onBlur={() => setCardTouched((t) => ({ ...t, number: true }))}
                            placeholder="4111 1111 1111 1111"
                            className="w-full h-11 px-3.5 rounded-xl border border-stone-border bg-white text-sm font-mono tracking-wider text-espresso placeholder:text-muted/60"
                          />
                          {cardTouched.number && cardNumberError && (
                            <p role="alert" className="text-xs text-terracotta-dark mt-1">
                              {cardNumberError}
                            </p>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label htmlFor="card-expiry" className="block text-xs font-medium text-roast mb-1">
                              Expiry (MM/YY)
                            </label>
                            <input
                              id="card-expiry"
                              type="text"
                              inputMode="numeric"
                              autoComplete="cc-exp"
                              maxLength={5}
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                              onBlur={() => setCardTouched((t) => ({ ...t, expiry: true }))}
                              placeholder="08/29"
                              className="w-full h-11 px-3.5 rounded-xl border border-stone-border bg-white text-sm font-mono text-espresso placeholder:text-muted/60"
                            />
                            {cardTouched.expiry && cardExpiryError && (
                              <p role="alert" className="text-xs text-terracotta-dark mt-1">
                                {cardExpiryError}
                              </p>
                            )}
                          </div>

                          <div>
                            <label htmlFor="card-cvv" className="block text-xs font-medium text-roast mb-1">
                              CVV
                            </label>
                            <input
                              id="card-cvv"
                              type="password"
                              inputMode="numeric"
                              autoComplete="cc-csc"
                              maxLength={4}
                              value={cardCvv}
                              onChange={(e) => setCardCvv(stripDigits(e.target.value))}
                              onBlur={() => setCardTouched((t) => ({ ...t, cvv: true }))}
                              placeholder="123"
                              className="w-full h-11 px-3.5 rounded-xl border border-stone-border bg-white text-sm font-mono text-espresso placeholder:text-muted/60"
                            />
                            {cardTouched.cvv && cardCvvError && (
                              <p role="alert" className="text-xs text-terracotta-dark mt-1">
                                {cardCvvError}
                              </p>
                            )}
                          </div>
                        </div>

                        <div>
                          <label htmlFor="card-name" className="block text-xs font-medium text-roast mb-1">
                            Name on card
                          </label>
                          <input
                            id="card-name"
                            type="text"
                            autoComplete="cc-name"
                            value={cardName}
                            onChange={(e) => setCardName(e.target.value)}
                            onBlur={() => setCardTouched((t) => ({ ...t, name: true }))}
                            placeholder="Souma Chakraborty"
                            className="w-full h-11 px-3.5 rounded-xl border border-stone-border bg-white text-sm text-espresso placeholder:text-muted/60"
                          />
                          {cardTouched.name && cardNameError && (
                            <p role="alert" className="text-xs text-terracotta-dark mt-1">
                              {cardNameError}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Net Banking */}
              <div
                className={`rounded-2xl border transition-all overflow-hidden ${
                  method === 'netbanking'
                    ? 'border-espresso bg-cream/60'
                    : 'border-stone-border bg-white hover:border-espresso/30'
                }`}
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={method === 'netbanking'}
                  onClick={() => selectMethod('netbanking')}
                  className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        method === 'netbanking' ? 'border-espresso' : 'border-stone-border'
                      }`}
                      aria-hidden="true"
                    >
                      {method === 'netbanking' && (
                        <span className="w-2 h-2 rounded-full bg-espresso" />
                      )}
                    </span>
                    <Building2 className="w-4.5 h-4.5 text-roast shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-bold text-espresso">Net banking</p>
                      <p className="text-xs text-muted">All major Indian banks supported</p>
                    </div>
                  </div>
                </button>

                {method === 'netbanking' && (
                  <div className="px-4 pb-4 pt-3 border-t border-stone-border/60 space-y-3">
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {popularBanks.map((bank) => {
                        const active = selectedBankCode === bank.code
                        return (
                          <button
                            key={bank.code}
                            type="button"
                            onClick={() => setSelectedBankCode(bank.code)}
                            className={`flex flex-col items-center gap-1.5 py-2.5 px-1.5 rounded-xl border text-[11px] font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'border-espresso bg-white text-espresso shadow-xs'
                                : 'border-stone-border bg-white/70 text-roast hover:border-espresso/40'
                            }`}
                          >
                            <span
                              className="w-7 h-7 rounded-full text-white text-[10px] font-bold flex items-center justify-center"
                              style={{ backgroundColor: bank.accent }}
                              aria-hidden="true"
                            >
                              {bank.shortName.slice(0, 2).toUpperCase()}
                            </span>
                            <span>{bank.shortName}</span>
                          </button>
                        )
                      })}
                    </div>

                    <div>
                      <label htmlFor="all-banks-select" className="block text-xs font-medium text-roast mb-1">
                        Or choose from all banks
                      </label>
                      <select
                        id="all-banks-select"
                        value={selectedBankCode}
                        onChange={(e) => setSelectedBankCode(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-xl border border-stone-border bg-white text-sm text-espresso cursor-pointer"
                      >
                        {BANKS.map((bank) => (
                          <option key={bank.code} value={bank.code}>
                            {bank.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* Cash on Delivery */}
              <div
                className={`rounded-2xl border transition-all ${
                  !codAllowed
                    ? 'border-stone-border/60 bg-linen/50 opacity-75'
                    : method === 'cod'
                      ? 'border-espresso bg-cream/60'
                      : 'border-stone-border bg-white hover:border-espresso/30'
                }`}
              >
                <button
                  type="button"
                  role="radio"
                  disabled={!codAllowed}
                  aria-checked={method === 'cod'}
                  onClick={() => selectMethod('cod')}
                  className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer disabled:cursor-not-allowed"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        method === 'cod' ? 'border-espresso' : 'border-stone-border'
                      }`}
                      aria-hidden="true"
                    >
                      {method === 'cod' && <span className="w-2 h-2 rounded-full bg-espresso" />}
                    </span>
                    <Banknote className="w-4.5 h-4.5 text-roast shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-bold text-espresso">Cash on delivery</p>
                      <p className="text-xs text-muted">
                        {codAllowed
                          ? 'Pay in cash or UPI scan when your order arrives'
                          : `Available only for orders under ₹5,000 (your total is ${formatINR(totals.amountPayable)})`}
                      </p>
                    </div>
                  </div>
                  {!codAllowed && (
                    <span className="text-[10px] font-semibold uppercase tracking-wide bg-stone-border/70 text-roast px-2 py-1 rounded-full shrink-0">
                      Under ₹5k
                    </span>
                  )}
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Desktop sticky right column */}
        <div className="hidden lg:block lg:col-span-5 lg:sticky lg:top-22 space-y-4">
          <OrderSummaryCard
            totals={totals}
            title="Order summary"
            showSavingsBanner
            footer={
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handlePay}
                  disabled={!isPaymentValid || processing}
                  aria-busy={processing}
                  className="w-full h-12 px-6 rounded-full bg-terracotta hover:bg-terracotta-dark text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:bg-stone-border disabled:text-muted disabled:cursor-not-allowed cursor-pointer tabular-nums"
                >
                  {processing && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  <span>{payButtonLabel}</span>
                </button>

                <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted">
                  <ShieldCheck className="w-3.5 h-3.5 text-sage" aria-hidden="true" />
                  Mock checkout — zero real payment data is stored
                </p>
              </div>
            }
          />

          {/* Compact items preview */}
          <div className="rounded-2xl border border-stone-border bg-paper p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-3">
              In this order
            </p>
            <ul className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
              {bag.map((entry) => {
                const product = PRODUCTS.find((p) => p.id === entry.productId)
                if (!product) return null
                const variant =
                  product.variants.find((v) => v.id === entry.variantId) ?? product.variants[0]
                return (
                  <li key={`${entry.productId}-${entry.variantId}`} className="flex items-center gap-3">
                    <img
                      src={product.image}
                      alt={product.altLabel}
                      className="w-10 h-12 object-cover rounded-lg bg-linen shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-espresso truncate">{product.name}</p>
                      <p className="text-[11px] text-muted truncate">
                        {variant.label} × {entry.quantity}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-espresso tabular-nums shrink-0">
                      {formatINR(getUnitPrice(product, variant) * entry.quantity)}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </div>

      {/* Mobile sticky summary & Pay bar anchored cleanly ABOVE the persistent footer (bottom-10) */}
      <div className="lg:hidden fixed bottom-10 left-0 right-0 z-25 border-t border-stone-border bg-paper/98 backdrop-blur-md shadow-[0_-6px_24px_rgba(28,24,20,0.08)]">
        {mobileSummaryOpen && (
          <div className="px-4 pt-3 pb-2 border-b border-stone-border space-y-1.5 text-xs bg-cream">
            <div className="flex justify-between text-roast">
              <span>Total MRP</span>
              <span className="tabular-nums">{formatINR(totals.totalMrp)}</span>
            </div>
            <div className="flex justify-between text-sage">
              <span>Product discount</span>
              <span className="tabular-nums">-{formatINR(totals.productDiscount)}</span>
            </div>
            {totals.couponDiscount > 0 && (
              <div className="flex justify-between text-sage">
                <span>Coupon ({totals.appliedCoupon?.code})</span>
                <span className="tabular-nums">-{formatINR(totals.couponDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-roast">
              <span>Delivery</span>
              <span className="tabular-nums">
                {totals.deliveryFee === 0 ? 'FREE' : formatINR(totals.deliveryFee)}
              </span>
            </div>
          </div>
        )}

        <div className="px-4 py-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileSummaryOpen((v) => !v)}
            aria-expanded={mobileSummaryOpen}
            className="text-left shrink-0 cursor-pointer"
          >
            <span className="flex items-center gap-1 text-[11px] font-medium text-muted">
              Total
              {mobileSummaryOpen ? (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </span>
            <span className="font-display text-lg font-extrabold text-espresso tabular-nums leading-tight block">
              {formatINR(totals.amountPayable)}
            </span>
          </button>

          <button
            type="button"
            onClick={handlePay}
            disabled={!isPaymentValid || processing}
            aria-busy={processing}
            className="flex-1 h-11 px-4 rounded-full bg-terracotta hover:bg-terracotta-dark text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:bg-stone-border disabled:text-muted disabled:cursor-not-allowed cursor-pointer tabular-nums"
          >
            {processing && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span className="truncate">{payButtonLabel}</span>
          </button>
        </div>
      </div>

      {/* Full-screen processing shield to guarantee zero double-taps */}
      {processing && (
        <div
          className="fixed inset-0 z-50 bg-cream/80 backdrop-blur-xs flex items-center justify-center p-6"
          role="alertdialog"
          aria-modal="true"
          aria-label="Processing payment"
        >
          <div className="rounded-3xl border border-stone-border bg-paper px-8 py-8 shadow-2xl text-center max-w-xs w-full animate-modal-in">
            <div className="w-14 h-14 rounded-full bg-terracotta-soft text-terracotta flex items-center justify-center mx-auto mb-4">
              <Loader2 className="w-7 h-7 animate-spin" aria-hidden="true" />
            </div>
            <p className="font-display text-xl font-bold text-espresso">Confirming payment…</p>
            <p className="text-xs text-muted mt-1.5 leading-relaxed">
              Please don&apos;t refresh or tap back while we finalize your mocked order.
            </p>
          </div>
        </div>
      )}

      <AddressModal
        open={addressModalOpen}
        initialMode={addressModalMode}
        onClose={() => setAddressModalOpen(false)}
      />
    </div>
  )
}
