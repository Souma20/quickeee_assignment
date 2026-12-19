import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'
import { useStore } from '../store/StoreContext'

export function ToastContainer() {
  const { toasts, dismissToast } = useStore()

  if (toasts.length === 0) return null

  return (
    <div
      className="fixed bottom-14 sm:bottom-14 left-4 right-4 sm:left-auto sm:right-6 z-50 flex flex-col gap-2 items-center sm:items-end pointer-events-none no-print"
      aria-live="polite"
      aria-relevant="additions"
    >
      {toasts.map((toast) => {
        const icon =
          toast.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#8ED1A2] shrink-0" aria-hidden="true" />
          ) : toast.tone === 'warning' ? (
            <AlertTriangle className="w-4 h-4 text-[#F3BE6B] shrink-0" aria-hidden="true" />
          ) : (
            <Info className="w-4 h-4 text-[#C9BFB3] shrink-0" aria-hidden="true" />
          )

        return (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto animate-toast-in w-full max-w-sm flex items-center gap-3 rounded-xl bg-espresso text-paper px-4 py-3 shadow-xl border border-white/10"
          >
            {icon}
            <p className="text-sm leading-snug flex-1">{toast.message}</p>
            {toast.actionLabel && toast.onAction && (
              <button
                type="button"
                onClick={() => {
                  toast.onAction?.()
                  dismissToast(toast.id)
                }}
                className="text-xs font-semibold text-[#FF9B7A] hover:text-white underline underline-offset-2 shrink-0 px-1 py-1 cursor-pointer"
              >
                {toast.actionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-paper/60 hover:text-paper p-1 -mr-1 rounded cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
