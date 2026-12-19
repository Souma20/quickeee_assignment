import type { Address, CardNetwork } from '../types/store'

export function isValidUpiId(upiId: string): boolean {
  const trimmed = upiId.trim()
  if (!trimmed) return false
  return /^[a-zA-Z0-9._-]{2,64}@[a-zA-Z0-9]{2,32}$/.test(trimmed)
}

export function stripDigits(value: string): string {
  return value.replace(/\D/g, '')
}

export function formatCardNumber(raw: string): string {
  const digits = stripDigits(raw).slice(0, 16)
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim()
}

export function detectCardNetwork(raw: string): CardNetwork {
  const digits = stripDigits(raw)
  if (!digits) return 'Unknown'

  if (/^4/.test(digits)) return 'Visa'

  // RuPay prefixes (checked before Mastercard range overlap safely)
  if (/^(60|65|81|82|508|353|356)/.test(digits)) return 'RuPay'

  // Mastercard: 51-55 or 2221-2720
  if (/^5[1-5]/.test(digits)) return 'Mastercard'
  if (/^2(22[1-9]|2[3-9]\d|[3-6]\d{2}|7[0-1]\d|720)/.test(digits)) return 'Mastercard'

  return 'Unknown'
}

export function validateCardNumber(raw: string): string | null {
  const digits = stripDigits(raw)
  if (!digits) return 'Enter your 16-digit card number.'
  if (digits.length < 16) return `Enter all 16 digits (${digits.length}/16 entered).`
  return null
}

export function formatExpiry(raw: string): string {
  const digits = stripDigits(raw).slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

export function validateExpiry(value: string): string | null {
  const digits = stripDigits(value)
  if (!digits) return 'Enter expiry (MM/YY).'
  if (digits.length !== 4) return 'Use MM/YY format.'

  const month = Number(digits.slice(0, 2))
  const year = 2000 + Number(digits.slice(2, 4))

  if (month < 1 || month > 12) return 'Enter a valid month (01–12).'

  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth() + 1

  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return 'This card appears to be expired.'
  }

  return null
}

export function validateCvv(value: string): string | null {
  const digits = stripDigits(value)
  if (!digits) return 'Enter CVV.'
  if (digits.length < 3 || digits.length > 4) return 'CVV must be 3 or 4 digits.'
  return null
}

export function validateCardName(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return 'Enter the name printed on the card.'
  if (trimmed.length < 2) return 'Name is too short.'
  return null
}

export function validateAddress(addr: Omit<Address, 'id'>): Record<string, string> {
  const errors: Record<string, string> = {}

  if (!addr.name.trim() || addr.name.trim().length < 2) {
    errors.name = 'Enter recipient full name.'
  }

  const phone = stripDigits(addr.phone)
  if (!/^[6-9]\d{9}$/.test(phone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.'
  }

  if (!addr.line1.trim() || addr.line1.trim().length < 5) {
    errors.line1 = 'Enter house / flat no., building and street.'
  }

  if (!addr.city.trim()) {
    errors.city = 'Enter city.'
  }

  if (!addr.state.trim()) {
    errors.state = 'Select or enter state.'
  }

  const pin = stripDigits(addr.pincode)
  if (!/^[1-9]\d{5}$/.test(pin)) {
    errors.pincode = 'Enter a valid 6-digit Indian pincode.'
  }

  return errors
}
