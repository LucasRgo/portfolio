import { AnimatePresence, m } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { TerminalFace } from '@/components/brand/TerminalFace'
import { useLocale } from '@/i18n/useLocale'
import { readStore, writeStore } from './storage'

const KEY = 'lrg.booted'
/** Disparado quando o boot some: animações de entrada que ficaram escondidas atrás dele recomeçam. */
export const BOOT_DONE = 'lrg:boot-done'
const STEP = 150

/** Boot de ~1.2s na primeira visita da sessao. Qualquer tecla ou clique pula. */
export function BootScreen({ disabled }: { disabled: boolean }) {
  const { t } = useLocale()
  const [visible, setVisible] = useState(() => !disabled && readStore('session', KEY) !== '1')
  const [shown, setShown] = useState(0)
  const total = t.boot.lines.length
  const wasVisible = useRef(visible)

  useEffect(() => {
    if (wasVisible.current && !visible) window.dispatchEvent(new Event(BOOT_DONE))
    wasVisible.current = visible
  }, [visible])

  useEffect(() => {
    if (!visible) return
    writeStore('session', KEY, '1')
    const timers = [
      ...Array.from({ length: total + 1 }, (_, i) => window.setTimeout(() => setShown(i + 1), 120 + i * STEP)),
      window.setTimeout(() => setVisible(false), 120 + (total + 2) * STEP + 250),
    ]
    const skip = () => setVisible(false)
    window.addEventListener('keydown', skip)
    window.addEventListener('pointerdown', skip)
    return () => {
      timers.forEach(window.clearTimeout)
      window.removeEventListener('keydown', skip)
      window.removeEventListener('pointerdown', skip)
    }
  }, [visible, total])

  return (
    <AnimatePresence>
      {visible && (
        <m.div
          aria-hidden="true"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-bg font-mono text-sm"
          exit={{ opacity: 0, scale: 1.04, filter: 'blur(6px)', transition: { duration: 0.45 } }}
        >
          <div className="scanlines pointer-events-none absolute inset-0" />
          <div className="w-[min(30rem,calc(100vw-3rem))]">
            <TerminalFace className="mb-6 size-12 text-accent" blink />
            <ul className="flex flex-col gap-1.5">
              {t.boot.lines.slice(0, shown).map((line) => (
                <li key={line} className="text-muted">
                  <span className="text-accent">[  OK  ]</span> {line}
                </li>
              ))}
              {shown > total && <li className="mt-2 text-fg">{t.boot.ready}</li>}
            </ul>
            <div className="mt-6 h-1 overflow-hidden rounded bg-line">
              <div className="h-full bg-accent transition-[width] duration-150" style={{ width: `${Math.min(100, (shown / (total + 1)) * 100)}%` }} />
            </div>
            <p className="mt-3 text-xs text-muted/70">{t.boot.skip}</p>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  )
}
