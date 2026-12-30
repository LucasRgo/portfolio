import { useCallback, useContext, useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { TerminalFace } from '@/components/brand/TerminalFace'
import { CLASSIC_HOME, HomeContext } from '@/components/layout/home'
import { Close } from '@/components/ui/icons'
import { galleryFor, videoFor } from '@/content/media'
import type { AchievementId } from '@/fx/achievements'
import { useFx } from '@/fx/useFx'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useReadyToType } from '@/hooks/useReadyToType'
import { useLocale } from '@/i18n/useLocale'
import { useTheme } from '@/theme/useTheme'
import { complete, runCommand, type CommandContext, type CommandResult, type Effect } from './commands'
import { RichOutput } from './RichOutput'
import { OutputLines, Prompt } from './TerminalOutput'

export const AUTOPLAY = ['neofetch', 'cat mission.txt', 'ls'] as const
/** Tempo para a saída de cada comando do roteiro terminar de animar antes do próximo. */
const PAUSE_AFTER: Record<string, number> = { neofetch: 2600, 'cat mission.txt': 2400 }
const SUGGESTIONS = ['agents', 'agents a24', 'ls projects', 'open oithaisa', 'theme random', 'help'] as const

/** Estado congelado no momento da execucao: `history`, `fortune` e `date` nao mudam a cada render. */
interface Entry {
  id: number
  command: string
  history: readonly string[]
  seed: number
  now: Date
  achievements: readonly AchievementId[]
}

/** Seções que só a home clássica tem: no espaço, `cd` responde ali mesmo com a lista. */
const LISTS: Record<string, string> = { 'cd stack': 'stack', 'cd certs': 'certs', 'cd lab': 'ls lab', 'cd freelance': 'ls freelance', 'cd testimonials': 'reviews', 'cd reviews': 'reviews' }

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

interface Props {
  className?: string
  /** hero: roteiro animado na home. dock: terminal flutuante, ja focado. */
  variant?: 'hero' | 'dock'
  /** Comando para rodar ao montar (dock aberto com comando). */
  initialCommand?: string
  onExit?: () => void
  /** Avisa cada comando que entrou na tela (roteiro ou digitado), para a página reagir. */
  onCommand?: (command: string) => void
  /** Roteiro digitado ao montar e atalhos do rodapé. */
  script?: readonly string[]
  suggestions?: readonly string[]
  /** O prompt já fica focado quando chega na tela. */
  ready?: boolean
}

export function Terminal({ className = '', variant = 'hero', initialCommand, onExit, onCommand, script = AUTOPLAY, suggestions = SUGGESTIONS, ready = false }: Props) {
  const { t, locale, setLocale } = useLocale()
  const { theme, setTheme } = useTheme()
  const fx = useFx()
  const navigate = useNavigate()
  const home = useContext(HomeContext)
  const reducedMotion = usePrefersReducedMotion()
  const dock = variant === 'dock'

  const [entries, setEntries] = useState<Entry[]>([])
  const [typing, setTyping] = useState<string | null>(null)
  const [autoplayDone, setAutoplayDone] = useState(dock)
  const [caret, setCaret] = useState(0)
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [cursor, setCursor] = useState<number | null>(null)
  const [options, setOptions] = useState<string[]>([])

  const nextId = useRef(0)
  const cancelled = useRef(dock)
  const ran = useRef(false)
  const bodyRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const sectionRef = useRef<HTMLElement>(null)

  const ctx: CommandContext = useMemo(() => ({ locale, t, theme }), [locale, t, theme])

  const snapshot = useCallback(
    (command: string, prior: readonly string[]): Entry => ({
      id: nextId.current++,
      command,
      history: prior,
      seed: Math.floor(Math.random() * 1_000_000),
      now: new Date(),
      achievements: fx.achievements,
    }),
    [fx.achievements],
  )

  const append = useCallback((entry: Entry) => setEntries((prev) => [...prev, entry]), [])

  /** Encerra a animação e mostra o restante do roteiro de uma vez. */
  const finishAutoplay = useCallback(() => {
    if (cancelled.current) return
    cancelled.current = true
    setTyping(null)
    setEntries((prev) => {
      const shown = prev.length
      return [...prev, ...script.slice(shown).map((command) => snapshot(command, []))]
    })
    setAutoplayDone(true)
  }, [script, snapshot])

  useEffect(() => {
    if (dock) return
    if (reducedMotion) {
      finishAutoplay()
      return
    }
    let active = true
    ;(async () => {
      await wait(700)
      for (const command of script) {
        for (let i = 1; i <= command.length; i++) {
          if (!active || cancelled.current) return
          setTyping(command.slice(0, i))
          await wait(38 + Math.random() * 45)
        }
        await wait(260)
        if (!active || cancelled.current) return
        setTyping(null)
        append(snapshot(command, []))
        await wait(PAUSE_AFTER[command] ?? 900)
      }
      if (active && !cancelled.current) {
        cancelled.current = true
        setAutoplayDone(true)
      }
    })()
    return () => {
      active = false
    }
    // Roteiro roda uma vez por montagem.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const notified = useRef(0)
  useEffect(() => {
    for (const entry of entries.slice(notified.current)) onCommand?.(entry.command)
    notified.current = entries.length
  }, [entries, onCommand])

  useEffect(() => {
    const body = bodyRef.current
    if (body) body.scrollTop = body.scrollHeight
  }, [entries, typing, autoplayDone, options])

  const applyEffect = useCallback(
    (effect: Effect | undefined) => {
      if (!effect) return
      switch (effect.type) {
        case 'navigate':
          navigate(effect.to)
          if (dock) onExit?.()
          break
        case 'scroll': {
          const behavior = reducedMotion ? 'auto' : 'smooth'
          const go = () => {
            if (effect.id === 'top') window.scrollTo({ top: 0, behavior })
            else document.getElementById(effect.id)?.scrollIntoView({ behavior, block: 'start' })
          }
          if (document.getElementById(effect.id)) go()
          else if (effect.id === 'top' && window.location.pathname === home) go()
          else if (effect.id === 'top') navigate(home)
          else navigate(`${home}#${effect.id}`)
          if (dock) onExit?.()
          break
        }
        case 'theme': {
          const box = sectionRef.current?.getBoundingClientRect()
          setTheme(effect.id, box ? { x: box.left + 24, y: box.bottom - 24 } : undefined)
          break
        }
        case 'locale':
          setLocale(effect.locale)
          break
        case 'clear':
          setEntries([])
          break
        case 'media': {
          const items = effect.kind === 'video' ? videoFor(effect.slug) : galleryFor(effect.slug)
          if (items) fx.openMedia(items)
          break
        }
        case 'fx':
          fx.play(effect.name)
          break
        case 'copy':
          void navigator.clipboard?.writeText(effect.text).catch(() => {})
          break
        case 'external':
          window.open(effect.href, '_blank', 'noopener,noreferrer')
          break
        case 'exit':
          onExit?.()
          break
      }
    },
    [dock, fx, home, navigate, onExit, reducedMotion, setLocale, setTheme],
  )

  const execute = useCallback(
    (raw: string) => {
      finishAutoplay()
      setOptions([])
      const typed = raw.trim()
      const command = home === CLASSIC_HOME ? typed : (LISTS[typed.replace(/\/$/, '')] ?? typed)
      if (!command) return
      const entry = snapshot(command, history)
      const result = runCommand(command, { ...ctx, ...entry })
      setHistory((prev) => [...prev, command])
      setCursor(null)
      if (result.effect?.type !== 'clear') append(entry)
      fx.unlock('hello')
      if (result.unlock) fx.unlock(result.unlock)
      applyEffect(result.effect)
    },
    [append, applyEffect, ctx, finishAutoplay, fx, history, home, snapshot],
  )

  useEffect(() => {
    if (!initialCommand || ran.current) return
    ran.current = true
    execute(initialCommand)
  }, [execute, initialCommand])

  useEffect(() => {
    if (dock) inputRef.current?.focus({ preventScroll: true })
  }, [dock])

  useReadyToType(inputRef, ready && autoplayDone)

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    execute(input)
    setInput('')
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab' && input.trim()) {
      e.preventDefault()
      const result = complete(input)
      setInput(result.value)
      setCaret(Infinity)
      setOptions(result.options)
    } else if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault()
      const next = cursor === null ? history.length - 1 : Math.max(0, cursor - 1)
      setCursor(next)
      setInput(history[next] ?? '')
      setCaret(Infinity)
    } else if (e.key === 'ArrowDown' && cursor !== null) {
      e.preventDefault()
      const next = cursor + 1
      if (next >= history.length) {
        setCursor(null)
        setInput('')
      } else {
        setCursor(next)
        setInput(history[next] ?? '')
        setCaret(Infinity)
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault()
      setEntries([])
      setOptions([])
    } else if (e.key === 'c' && e.ctrlKey && !window.getSelection()?.toString()) {
      e.preventDefault()
      setInput('')
      setOptions([])
    } else if (e.key === 'Escape' && dock) {
      onExit?.()
    }
  }

  const focusInput = () => {
    if (window.getSelection()?.toString()) return
    finishAutoplay()
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }))
  }

  const inputId = dock ? 'dock-terminal-input' : 'terminal-input'

  return (
    <section
      ref={sectionRef}
      aria-label={dock ? t.terminal.dockLabel : t.terminal.regionLabel}
      className={`terminal-glow flex flex-col overflow-hidden rounded-xl border border-line bg-surface/95 font-mono leading-relaxed shadow-2xl shadow-black/40 ${
        dock ? 'text-[13px]' : 'text-sm sm:text-[15px]'
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-line bg-elevated/70 px-4 py-2">
        <div className="flex min-w-0 items-center gap-2 text-xs text-muted">
          <span aria-hidden="true" className="mr-1 hidden gap-1.5 sm:flex">
            <span className="size-2.5 rounded-full bg-danger/80" />
            <span className="size-2.5 rounded-full bg-warn/80" />
            <span className="size-2.5 rounded-full bg-accent/80" />
          </span>
          <TerminalFace className="size-4 shrink-0 text-accent" />
          <span className="truncate">{t.terminal.title}</span>
        </div>
        <div className="flex items-center gap-3 text-xs">
          {!autoplayDone && (
            <button type="button" onClick={finishAutoplay} className="text-muted underline-offset-4 hover:text-fg hover:underline">
              {t.terminal.skip}
            </button>
          )}
          {dock ? (
            <button type="button" onClick={onExit} aria-label={t.terminal.close} className="rounded p-0.5 text-muted hover:text-fg">
              <Close size={16} />
            </button>
          ) : (
            <span className="flex items-center gap-1.5 text-muted">
              <span aria-hidden="true" className="size-1.5 animate-pulse rounded-full bg-accent" />
              {t.terminal.interactive}
            </span>
          )}
        </div>
      </div>

      {/* Clique no corpo leva o foco ao prompt; teclado chega ao input pelo Tab normalmente. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
      <div ref={bodyRef} onClick={focusInput} className={`cursor-text overflow-y-auto ${dock ? 'min-h-0 flex-1 px-4 py-3' : 'min-h-[18rem] max-h-[min(30rem,calc(100svh-9rem))] sm:max-h-[min(40rem,calc(100svh-9rem))] px-4 py-3 sm:px-6 lg:max-h-none lg:min-h-0 lg:flex-1'}`}>
        <div role="log" aria-live={autoplayDone ? 'polite' : 'off'} aria-relevant="additions">
          {entries.map((entry) => (
            <div key={entry.id} className="terminal-entry mb-2">
              <div>
                <Prompt />
                <span className="text-fg">{entry.command}</span>
              </div>
              <EntryOutput result={runCommand(entry.command, { ...ctx, ...entry })} onRun={execute} compact={!dock} />
            </div>
          ))}
        </div>

        {typing !== null && (
          <div aria-hidden="true">
            <Prompt />
            <span className="text-fg">{typing}</span>
            <span className="cursor-blink ml-px inline-block h-[1.05em] w-[0.55em] translate-y-[0.15em] bg-accent" />
          </div>
        )}

        {autoplayDone && (
          <form onSubmit={onSubmit} className="-mx-1 flex items-center rounded px-1 focus-within:ring-1 focus-within:ring-accent/60">
            <label htmlFor={inputId} className="sr-only">
              {t.terminal.inputLabel}
            </label>
            <Prompt />
            <span className="relative flex min-w-0 flex-1 items-center">
              <input
                ref={inputRef}
                id={inputId}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value)
                  setCaret(e.target.selectionStart ?? e.target.value.length)
                  if (options.length) setOptions([])
                }}
                onKeyDown={onKeyDown}
                onSelect={(e) => setCaret(e.currentTarget.selectionStart ?? 0)}
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="send"
                placeholder={t.terminal.placeholder}
                className="min-w-0 flex-1 bg-transparent text-fg caret-transparent placeholder:text-muted/70 placeholder-shown:indent-[1.2ch] focus:outline-none"
              />
              <span aria-hidden="true" className="cursor-blink pointer-events-none absolute h-[1.15em] w-[1ch] bg-accent/80" style={{ left: `min(${Math.min(caret, input.length)}ch, 100% - 1ch)` }} />
            </span>
          </form>
        )}
        {options.length > 0 && (
          <p data-testid="completions" className="mt-1 flex flex-wrap gap-x-4 text-info">
            {options.map((option) => (
              <span key={option}>{option}</span>
            ))}
          </p>
        )}
      </div>

      <div role="group" aria-label={t.terminal.suggestionsLabel} className="flex flex-wrap gap-2 border-t border-line px-3 py-2">
        {suggestions.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => execute(cmd)}
            className="shrink-0 rounded-md border border-line px-2 py-1 text-xs text-muted transition-colors hover:border-accent/60 hover:text-accent"
          >
            {cmd}
          </button>
        ))}
      </div>
    </section>
  )
}

function EntryOutput({ result, onRun, compact }: { result: CommandResult; onRun: (command: string) => void; compact: boolean }) {
  if (result.rich) return <RichOutput id={result.rich} onRun={onRun} compact={compact} />
  return <OutputLines lines={result.lines} onRun={onRun} />
}
