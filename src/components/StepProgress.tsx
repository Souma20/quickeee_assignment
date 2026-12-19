import { Check } from 'lucide-react'
import { Link } from 'react-router-dom'

const FLOW_STEPS = [
  { id: 1, label: 'Catalogue', path: '/' },
  { id: 2, label: 'Bag', path: '/bag' },
  { id: 3, label: 'Coupons', path: '/coupons' },
  { id: 4, label: 'Checkout', path: '/checkout' },
  { id: 5, label: 'Confirmed', path: '/success' },
]

export function StepProgress({ current }: { current: 1 | 2 | 3 | 4 | 5 }) {
  return (
    <nav aria-label="Checkout progress" className="w-full overflow-x-auto no-scrollbar">
      <ol className="flex items-center gap-1.5 sm:gap-2 min-w-max py-1">
        {FLOW_STEPS.map((step, idx) => {
          const isDone = step.id < current
          const isActive = step.id === current
          const isClickable = step.id < current && current !== 5

          const pill = (
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-espresso text-paper'
                  : isDone
                    ? 'bg-sage-soft text-sage hover:bg-[#d8e6db]'
                    : 'bg-linen text-muted'
              }`}
            >
              {isDone ? (
                <Check className="w-3 h-3 stroke-[2.5]" aria-hidden="true" />
              ) : (
                <span className="font-mono text-[10px]">0{step.id}</span>
              )}
              <span>{step.label}</span>
            </span>
          )

          return (
            <li key={step.id} className="inline-flex items-center gap-1.5 sm:gap-2">
              {isClickable ? (
                <Link to={step.path} className="rounded-full focus-visible:ring-2">
                  {pill}
                </Link>
              ) : (
                <span aria-current={isActive ? 'step' : undefined}>{pill}</span>
              )}
              {idx < FLOW_STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`w-3 sm:w-5 h-px ${isDone ? 'bg-sage/60' : 'bg-stone-border'}`}
                />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
