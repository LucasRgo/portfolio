import { AnimatePresence, m } from 'framer-motion'
import { TerminalFace } from '@/components/brand/TerminalFace'
import { useLocale } from '@/i18n/useLocale'
import type { Toast } from './FxContext'

const TONE = { accent: 'text-accent', info: 'text-info', warn: 'text-warn' } as const

export function Toasts({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: number) => void }) {
  const { t } = useLocale()
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={t.fx.toastsLabel}
      className="fx-toasts pointer-events-none fixed bottom-4 left-4 z-[70] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <m.button
            key={toast.id}
            type="button"
            layout="position"
            initial={{ opacity: 0, x: -40, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -40, transition: { duration: 0.2 } }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            onClick={() => onDismiss(toast.id)}
            className="pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-lg border border-accent/40 bg-surface/95 p-3 text-left font-mono text-xs shadow-xl shadow-black/40 backdrop-blur"
          >
            <span aria-hidden="true" className="toast-timer absolute inset-x-0 bottom-0 h-0.5 origin-left bg-accent/70" />
            <TerminalFace className={`mt-0.5 size-5 shrink-0 ${TONE[toast.tone ?? 'accent']}`} />
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className={`tracking-wide uppercase ${TONE[toast.tone ?? 'accent']}`}>{toast.title}</span>
              <span className="text-sm text-fg">{toast.body}</span>
            </span>
          </m.button>
        ))}
      </AnimatePresence>
    </div>
  )
}
