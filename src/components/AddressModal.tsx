import { Check, MapPin, Plus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { INDIAN_STATES } from '../data/checkout'
import { useStore } from '../store/StoreContext'
import type { Address } from '../types/store'
import { stripDigits, validateAddress } from '../utils/validation'

interface AddressModalProps {
  open: boolean
  initialMode?: 'list' | 'add'
  onClose: () => void
}

export function AddressModal({ open, initialMode = 'list', onClose }: AddressModalProps) {
  const { addresses, selectedAddress, selectAddress, addAddress } = useStore()
  const [mode, setMode] = useState<'list' | 'add'>(initialMode)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [form, setForm] = useState<Omit<Address, 'id'>>({
    label: 'Home',
    name: '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: 'West Bengal',
    pincode: '',
  })

  useEffect(() => {
    if (!open) return
    setMode(initialMode)
    setErrors({})
  }, [open, initialMode])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const updateField = <K extends keyof Omit<Address, 'id'>>(
    key: K,
    value: Omit<Address, 'id'>[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const nextErrors = validateAddress(form)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    addAddress({
      ...form,
      name: form.name.trim(),
      phone: stripDigits(form.phone),
      line1: form.line1.trim(),
      line2: form.line2?.trim() || undefined,
      city: form.city.trim(),
      pincode: stripDigits(form.pincode),
    })
    setForm({
      label: 'Home',
      name: '',
      phone: '',
      line1: '',
      line2: '',
      city: '',
      state: 'West Bengal',
      pincode: '',
    })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="address-modal-title"
    >
      <div
        className="absolute inset-0 bg-espresso/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-paper shadow-2xl border border-stone-border max-h-[92dvh] flex flex-col animate-slide-up sm:animate-modal-in overflow-hidden">
        <div className="flex items-center justify-between px-5 sm:px-6 h-16 border-b border-stone-border shrink-0">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-terracotta" aria-hidden="true" />
            <h2 id="address-modal-title" className="font-display text-lg font-bold text-espresso">
              {mode === 'list' ? 'Select delivery address' : 'Add new address'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close address dialog"
            className="w-10 h-10 rounded-full hover:bg-linen flex items-center justify-center text-espresso cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-6">
          {mode === 'list' ? (
            <div className="space-y-3">
              {addresses.map((addr) => {
                const isSelected = selectedAddress?.id === addr.id
                return (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => {
                      selectAddress(addr.id)
                      onClose()
                    }}
                    className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'border-espresso bg-cream shadow-xs'
                        : 'border-stone-border bg-white hover:border-espresso/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm text-espresso">{addr.name}</span>
                          <span className="text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-linen text-roast">
                            {addr.label}
                          </span>
                        </div>
                        <p className="text-sm text-roast mt-1 leading-snug">
                          {addr.line1}
                          {addr.line2 ? `, ${addr.line2}` : ''}
                        </p>
                        <p className="text-xs text-muted mt-0.5">
                          {addr.city}, {addr.state} — {addr.pincode}
                        </p>
                        <p className="text-xs font-mono text-muted mt-1">+91 {addr.phone}</p>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                          isSelected
                            ? 'bg-espresso border-espresso text-paper'
                            : 'border-stone-border'
                        }`}
                        aria-hidden="true"
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                    </div>
                  </button>
                )
              })}

              <button
                type="button"
                onClick={() => setMode('add')}
                className="w-full h-12 rounded-2xl border border-dashed border-stone-border hover:border-espresso bg-transparent text-sm font-semibold text-espresso flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Add a new address
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-roast mb-2">
                  Label
                </span>
                <div className="flex gap-2">
                  {(['Home', 'Work', 'Other'] as const).map((lbl) => (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => updateField('label', lbl)}
                      className={`px-4 h-9 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                        form.label === lbl
                          ? 'bg-espresso text-paper border-espresso'
                          : 'bg-white text-roast border-stone-border hover:border-espresso/40'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="addr-name" className="block text-xs font-medium text-roast mb-1">
                    Full name
                  </label>
                  <input
                    id="addr-name"
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    placeholder="Ananya Sen"
                    className="w-full h-11 px-3.5 rounded-xl border border-stone-border bg-white text-sm text-espresso placeholder:text-muted/70"
                  />
                  {errors.name && <p className="text-xs text-terracotta-dark mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="addr-phone" className="block text-xs font-medium text-roast mb-1">
                    Mobile number
                  </label>
                  <input
                    id="addr-phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    maxLength={10}
                    value={form.phone}
                    onChange={(e) => updateField('phone', stripDigits(e.target.value))}
                    placeholder="9876543210"
                    className="w-full h-11 px-3.5 rounded-xl border border-stone-border bg-white text-sm font-mono text-espresso placeholder:text-muted/70"
                  />
                  {errors.phone && (
                    <p className="text-xs text-terracotta-dark mt-1">{errors.phone}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="addr-line1" className="block text-xs font-medium text-roast mb-1">
                  Flat / House no., street
                </label>
                <input
                  id="addr-line1"
                  type="text"
                  autoComplete="address-line1"
                  value={form.line1}
                  onChange={(e) => updateField('line1', e.target.value)}
                  placeholder="22A Park Street, Apt 4C"
                  className="w-full h-11 px-3.5 rounded-xl border border-stone-border bg-white text-sm text-espresso placeholder:text-muted/70"
                />
                {errors.line1 && <p className="text-xs text-terracotta-dark mt-1">{errors.line1}</p>}
              </div>

              <div>
                <label htmlFor="addr-line2" className="block text-xs font-medium text-roast mb-1">
                  Landmark <span className="text-muted">(optional)</span>
                </label>
                <input
                  id="addr-line2"
                  type="text"
                  autoComplete="address-line2"
                  value={form.line2}
                  onChange={(e) => updateField('line2', e.target.value)}
                  placeholder="Opposite Flurys"
                  className="w-full h-11 px-3.5 rounded-xl border border-stone-border bg-white text-sm text-espresso placeholder:text-muted/70"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label htmlFor="addr-city" className="block text-xs font-medium text-roast mb-1">
                    City
                  </label>
                  <input
                    id="addr-city"
                    type="text"
                    value={form.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    placeholder="Kolkata"
                    className="w-full h-11 px-3.5 rounded-xl border border-stone-border bg-white text-sm text-espresso placeholder:text-muted/70"
                  />
                  {errors.city && <p className="text-xs text-terracotta-dark mt-1">{errors.city}</p>}
                </div>

                <div>
                  <label htmlFor="addr-state" className="block text-xs font-medium text-roast mb-1">
                    State
                  </label>
                  <select
                    id="addr-state"
                    value={form.state}
                    onChange={(e) => updateField('state', e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-stone-border bg-white text-sm text-espresso"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="addr-pin" className="block text-xs font-medium text-roast mb-1">
                    Pincode
                  </label>
                  <input
                    id="addr-pin"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={form.pincode}
                    onChange={(e) => updateField('pincode', stripDigits(e.target.value))}
                    placeholder="700016"
                    className="w-full h-11 px-3.5 rounded-xl border border-stone-border bg-white text-sm font-mono text-espresso placeholder:text-muted/70"
                  />
                  {errors.pincode && (
                    <p className="text-xs text-terracotta-dark mt-1">{errors.pincode}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setMode('list')}
                  className="h-11 px-5 rounded-full border border-stone-border text-sm font-semibold text-espresso hover:bg-linen transition-colors cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-1 h-11 px-5 rounded-full bg-espresso text-paper text-sm font-semibold hover:bg-roast transition-colors cursor-pointer"
                >
                  Save &amp; deliver here
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
