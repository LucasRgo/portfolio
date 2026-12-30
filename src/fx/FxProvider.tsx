import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { FxName } from '@/components/terminal/commands'
import { TerminalDock } from '@/components/terminal/TerminalDock'
import type { MediaItem } from '@/content/media'
import { projects } from '@/content/projects'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useLocale } from '@/i18n/useLocale'
import { useTheme } from '@/theme/useTheme'
import { ACHIEVEMENTS, ACHIEVEMENTS_KEY, CASES_KEY, caseAchievements, parseStored, parseStringList, type AchievementId } from './achievements'
import { BootScreen } from './BootScreen'
import { FxContext, type FxContextValue, type Toast } from './FxContext'
import { MatrixRain } from './MatrixRain'
import { MediaViewer } from './MediaViewer'
import { readStore, writeStore } from './storage'
import { Toasts } from './Toasts'
import { Train } from './Train'
import { useKonami } from './useKonami'

function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null
  return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)
}

/** `boot={false}` pula a tela de inicialização (as versões em teste têm a própria abertura). */
export function FxProvider({ children, boot = true }: { children: ReactNode; boot?: boolean }) {
  const { l, t, locale } = useLocale()
  const { theme } = useTheme()
  const reducedMotion = usePrefersReducedMotion()

  const [achievements, setAchievements] = useState<AchievementId[]>(() => parseStored(readStore('local', ACHIEVEMENTS_KEY)))
  const [toasts, setToasts] = useState<Toast[]>([])
  const [media, setMedia] = useState<{ items: MediaItem[]; index: number }>({ items: [], index: 0 })
  const [effect, setEffect] = useState<FxName | null>(null)
  const [terminal, setTerminal] = useState<{ open: boolean; command?: string; key: number }>({ open: false, key: 0 })
  const toastId = useRef(0)
  const unlocked = useRef(new Set(achievements))

  const dismiss = useCallback((id: number) => setToasts((prev) => prev.filter((x) => x.id !== id)), [])

  const toast = useCallback(
    (input: Omit<Toast, 'id'>) => {
      const id = toastId.current++
      setToasts((prev) => [...prev.slice(-2), { ...input, id }])
      window.setTimeout(() => dismiss(id), 4600)
    },
    [dismiss],
  )

  const unlock = useCallback(
    (id: AchievementId) => {
      if (unlocked.current.has(id)) return
      unlocked.current.add(id)
      const next = [...unlocked.current]
      setAchievements(next)
      writeStore('local', ACHIEVEMENTS_KEY, JSON.stringify(next))
      const def = ACHIEVEMENTS.find((a) => a.id === id)
      if (def) toast({ title: `${t.fx.achievement} · ${next.length}/${ACHIEVEMENTS.length}`, body: `${l(def.name)}: ${l(def.hint)}` })
    },
    [l, t.fx.achievement, toast],
  )

  const openMedia = useCallback(
    (items: MediaItem[], index = 0) => {
      if (!items.length) return
      setMedia({ items, index })
      if (items.some((item) => item.kind === 'youtube')) unlock('cinephile')
    },
    [unlock],
  )

  const play = useCallback(
    (name: FxName) => {
      if (reducedMotion) {
        toast({ title: name, body: '⏸ prefers-reduced-motion', tone: 'info' })
        return
      }
      setEffect(name)
    },
    [reducedMotion, toast],
  )

  const openTerminal = useCallback(
    (command?: string, via: 'shortcut' | 'click' = 'click') => {
      // Com comando, abre uma sessao nova; sem comando, reabre a mesma (historico preservado).
      setTerminal((prev) => ({ open: true, command, key: command ? prev.key + 1 : prev.key }))
      if (via === 'shortcut') unlock('shortcut')
    },
    [unlock],
  )
  const closeTerminal = useCallback(() => setTerminal((prev) => ({ ...prev, open: false })), [])

  const visitCase = useCallback(
    (slug: string) => {
      const read = new Set(parseStringList(readStore('local', CASES_KEY)))
      read.add(slug)
      writeStore('local', CASES_KEY, JSON.stringify([...read]))
      for (const id of caseAchievements(read.size, projects.length)) unlock(id)
    },
    [unlock],
  )

  // Tema e idioma: conquista na primeira troca (ignora o valor inicial).
  const first = useRef({ theme, locale })
  useEffect(() => {
    if (theme !== first.current.theme) unlock('themer')
  }, [theme, unlock])
  useEffect(() => {
    if (locale !== first.current.locale) unlock('polyglot')
  }, [locale, unlock])

  // ` ou Ctrl+K abre o terminal de qualquer lugar.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const backtick = e.key === '`' || e.code === 'Backquote'
      const ctrlK = e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)
      if (ctrlK || (backtick && !isTyping(e.target))) {
        e.preventDefault()
        if (terminal.open) closeTerminal()
        else openTerminal(undefined, 'shortcut')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [closeTerminal, openTerminal, terminal.open])

  useKonami(() => {
    unlock('konami')
    toast({ title: t.fx.konami, body: 'matrix', tone: 'warn' })
    play('matrix')
    unlock('neo')
  })

  const value = useMemo<FxContextValue>(
    () => ({
      achievements,
      unlock,
      toast,
      openMedia,
      play,
      openTerminal,
      closeTerminal,
      terminalOpen: terminal.open,
      visitCase,
    }),
    [achievements, unlock, toast, openMedia, play, openTerminal, closeTerminal, terminal.open, visitCase],
  )

  const endEffect = useCallback(() => setEffect(null), [])
  const setMediaIndex = useCallback((index: number) => setMedia((prev) => ({ ...prev, index })), [])
  const closeMedia = useCallback(() => setMedia({ items: [], index: 0 }), [])

  return (
    <FxContext.Provider value={value}>
      {children}
      <TerminalDock key={terminal.key} open={terminal.open} command={terminal.command} onClose={closeTerminal} />
      <MediaViewer
        items={media.items}
        index={media.index}
        onIndex={setMediaIndex}
        onClose={closeMedia}
      />
      {effect === 'matrix' && <MatrixRain onDone={endEffect} />}
      {effect === 'sl' && <Train onDone={endEffect} />}
      <Toasts toasts={toasts} onDismiss={dismiss} />
      {boot && <BootScreen disabled={reducedMotion} />}
    </FxContext.Provider>
  )
}
