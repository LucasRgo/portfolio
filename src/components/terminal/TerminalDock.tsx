import { AnimatePresence, m } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { useModal } from '@/fx/useModal'
import { useLocale } from '@/i18n/useLocale'
import { Terminal } from './Terminal'

/** Terminal estilo Quake: desce do topo em qualquer página. */
export function TerminalDock({ open, command, onClose }: { open: boolean; command?: string; onClose: () => void }) {
  const { t } = useLocale()
  const dialog = useRef<HTMLDivElement>(null)
  useModal(dialog, open)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  return (
    <AnimatePresence>
      {open && (
        <>
          <m.div
            key="backdrop"
            aria-hidden="true"
            className="fixed inset-0 z-[65] bg-bg/50 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <m.div
            key="dock"
            ref={dialog}
            role="dialog"
            aria-modal="true"
            aria-label={t.terminal.dockLabel}
            className="fixed inset-x-2 top-2 z-[66] mx-auto flex h-[min(34rem,70vh)] max-w-4xl sm:inset-x-6 sm:top-16"
            initial={{ y: '-110%', opacity: 0.6 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '-110%', opacity: 0.4, transition: { duration: 0.22 } }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          >
            <Terminal variant="dock" initialCommand={command} onExit={onClose} className="w-full ring-1 ring-accent/30" />
          </m.div>
        </>
      )}
    </AnimatePresence>
  )
}
