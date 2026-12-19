import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  actionLabel: string
  actionTo?: string
  onAction?: () => void
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="rounded-3xl border border-dashed border-stone-border bg-paper px-6 py-14 sm:py-20 text-center max-w-lg mx-auto">
      <div className="mx-auto w-14 h-14 rounded-2xl bg-linen flex items-center justify-center mb-5 text-roast">
        <Icon className="w-7 h-7 stroke-[1.7]" aria-hidden="true" />
      </div>
      <h2 className="font-display text-2xl font-bold text-espresso tracking-tight">
        {title}
      </h2>
      <p className="mt-2 text-sm text-muted leading-relaxed max-w-sm mx-auto">
        {description}
      </p>
      <div className="mt-7">
        {actionTo ? (
          <Link
            to={actionTo}
            className="inline-flex items-center justify-center h-11 px-6 rounded-full bg-espresso text-paper text-sm font-semibold hover:bg-roast transition-colors"
          >
            {actionLabel}
          </Link>
        ) : (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center justify-center h-11 px-6 rounded-full bg-espresso text-paper text-sm font-semibold hover:bg-roast transition-colors cursor-pointer"
          >
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  )
}
