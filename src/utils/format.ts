const inrFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
})

/**
 * Formats an integer rupee amount in standard Indian grouping format: ₹1,299, ₹12,499
 */
export function formatINR(amount: number): string {
  const safe = Math.round(Number.isFinite(amount) ? amount : 0)
  if (safe < 0) {
    return `-₹${inrFormatter.format(Math.abs(safe))}`
  }
  return `₹${inrFormatter.format(safe)}`
}

export function calcDiscountPercent(price: number, mrp: number): number {
  if (mrp <= 0 || price >= mrp) return 0
  return Math.round(((mrp - price) / mrp) * 100)
}

export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate.length === 10 ? `${isoDate}T00:00:00` : isoDate)
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function formatDeliveryDate(isoDate: string): string {
  const date = new Date(isoDate.length === 10 ? `${isoDate}T00:00:00` : isoDate)
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(date)
}

export function formatDateTimeIST(isoTimestamp: string): string {
  const date = new Date(isoTimestamp)
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date)
}

export function generateOrderId(): string {
  const year = new Date().getFullYear()
  const rand = Math.floor(10000 + Math.random() * 89999)
  return `KR-${year}-${rand}`
}

export function addDaysISO(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date.toISOString().split('T')[0]
}
