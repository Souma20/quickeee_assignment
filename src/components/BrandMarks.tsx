import type { CardNetwork } from '../types/store'

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-baseline gap-0.5 select-none">
      <span
        className={`font-display font-extrabold tracking-tight text-espresso ${
          compact ? 'text-xl' : 'text-2xl'
        }`}
      >
        kāru
      </span>
      <span
        className={`font-display font-extrabold text-terracotta ${
          compact ? 'text-xl' : 'text-2xl'
        }`}
      >
        .
      </span>
    </span>
  )
}

export function CardNetworkBadge({ network }: { network: CardNetwork }) {
  if (network === 'Visa') {
    return (
      <span
        className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-bold tracking-wider bg-[#1A1F71] text-white"
        aria-label="Visa card detected"
      >
        VISA
      </span>
    )
  }

  if (network === 'Mastercard') {
    return (
      <span
        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-paper border border-stone-border"
        aria-label="Mastercard detected"
      >
        <span className="inline-flex items-center -space-x-1.5">
          <span className="w-3 h-3 rounded-full bg-[#EB001B]" />
          <span className="w-3 h-3 rounded-full bg-[#F79E1B]/90" />
        </span>
        <span className="text-[10px] font-semibold text-espresso">MC</span>
      </span>
    )
  }

  if (network === 'RuPay') {
    return (
      <span
        className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wide bg-[#0B4EA2] text-white"
        aria-label="RuPay card detected"
      >
        RuPay<span className="text-[#F37021] ml-0.5">›</span>
      </span>
    )
  }

  return null
}

export function UpiAppBadge({ app }: { app: 'Google Pay' | 'PhonePe' | 'Paytm' }) {
  if (app === 'Google Pay') {
    return (
      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white border border-stone-border font-display font-bold text-xs">
        <span className="text-[#4285F4]">G</span>
      </span>
    )
  }
  if (app === 'PhonePe') {
    return (
      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#5F259F] text-white font-display font-bold text-xs">
        Pe
      </span>
    )
  }
  return (
    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#00BAF2] text-white font-display font-bold text-[10px] tracking-tighter">
      Pay
    </span>
  )
}
