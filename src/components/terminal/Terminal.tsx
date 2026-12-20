import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { TerminalFace } from '@/components/brand/TerminalFace'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useLocale } from '@/i18n/useLocale'
import { useTheme } from '@/theme/useTheme'
import { runCommand, type CommandContext, type Effect } from './commands'
import { OutputLines, Prompt } from './TerminalOutput'

export const AUTOPLAY = ['whoami', 'ls projects', 'cat oithaisa.md'] as const
const SUGGESTIONS = ['whoami', 'ls projects', 'cat oithaisa.md', 'open oithaisa', 'theme', 'help'] as const

interface Entry {
  id: number
  command: string
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export function Terminal({ className = '' }: { className?: string }) {
  const { t, locale, setLocale } = useLocale()
  const { theme, setTheme } = useTheme()
  const navigate = useNavigate()
  const reducedMotion = usePrefersReducedMotion()

  const [entries, setEntries] = useState<Entry[]>([])
  const [typing, setTyping] = useState<string | null>(null)
  const [autoplayDone, setAutoplayDone] = useState(false)
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [cursor, setCursor] = useState<number | null>(null)

  const nextId = useRef(0)
  const cancelled = useRef(false)
  const bodyRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const ctx: CommandContext = useMemo(() => ({ locale, t, theme }), [locale, t, theme])

  const append = useCallback((command: string) => {
    setEntries((prev) => [...prev, { id: nextId.current++, command }])
  }, [])

  /** Encerra a animação e mostra o restante do roteiro de uma vez. */
  const finishAutoplay = useCallback(() => {
    if (cancelled.current) return
    cancelled.current = true
    setTyping(null)
    setEntries((prev) => {
      const shown = prev.length
      return [...prev, ...AUTOPLAY.slice(shown).map((command) => ({ id: nextId.current++, command }))]
    })
    setAutoplayDone(true)
  }, [])

  useEffect(() => {
    if (reducedMotion) {
      finishAutoplay()
      return
    }
    let active = true
    ;(async () => {
      await wait(700)
      for (const command of AUTOPLAY) {
        for (let i = 1; i <= command.length; i++) {
          if (!active || cancelled.current) return
          setTyping(command.slice(0, i))
          await wait(38 + Math.random() * 45)
        }
        await wait(260)
        if (!active || cancelled.current) return
        setTyping(null)
        append(command)
        await wait(900)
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

  useEffect(() => {
    const body = bodyRef.current
    if (body) body.scrollTop = body.scrollHeight
  }, [entries, typing, autoplayDone])

  const applyEffect = useCallback(
    (effect: Effect | undefined) => {
      if (!effect) return
      switch (effect.type) {
        case 'navigate':
          navigate(effect.to)
          break
        case 'scroll': {
          const behavior = reducedMotion ? 'auto' : 'smooth'
          if (effect.id === 'top') window.scrollTo({ top: 0, behavior })
          else document.getElementById(effect.id)?.scrollIntoView({ behavior, block: 'start' })
          break
        }
        case 'theme':
          setTheme(effect.id)
          break
        case 'locale':
          setLocale(effect.locale)
          break
        case 'clear':
          setEntries([])
          break
      }
    },
    [navigate, reducedMotion, setLocale, setTheme],
  )

  const execute = useCallback(
    (raw: string) => {
      finishAutoplay()
      const command = raw.trim()
      if (!command) return
      const result = runCommand(command, ctx)
      setHistory((prev) => [...prev, command])
      setCursor(null)
      if (result.effect?.type !== 'clear') append(command)
      applyEffect(result.effect)
    },
    [append, applyEffect, ctx, finishAutoplay],
  )

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    execute(input)
    setInput('')
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault()
      const next = cursor === null ? history.length - 1 : Math.max(0, cursor - 1)
      setCursor(next)
      setInput(history[next] ?? '')
    } else if (e.key === 'ArrowDown' && cursor !== null) {
      e.preventDefault()
      const next = cursor + 1
      if (next >= history.length) {
        setCursor(null)
        setInput('')
      } else {
        setCursor(next)
        setInput(history[next] ?? '')
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault()
      setEntries([])
    }
  }

  const focusInput = () => {
    if (window.getSelection()?.toString()) return
    finishAutoplay()
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }))
  }

  return (
    <section
      aria-label={t.terminal.regionLabel}
      className={`overflow-hidden rounded-xl border border-line bg-surface/95 font-mono text-[13px] leading-relaxed shadow-2xl shadow-black/40 ${className}`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-line bg-elevated/70 px-4 py-2">
        <div className="flex min-w-0 items-center gap-2 text-xs text-muted">
          <TerminalFace className="size-4 shrink-0 text-accent" />
          <span className="truncate">{t.terminal.title}</span>
        </div>
        <div className="flex items-center gap-3 text-xs">
          {!autoplayDone && (
            <button type="button" onClick={finishAutoplay} className="text-muted underline-offset-4 hover:text-fg hover:underline">
              {t.terminal.skip}
            </button>
          )}
          <span className="flex items-center gap-1.5 text-muted">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
            {t.terminal.interactive}
          </span>
        </div>
      </div>

      {/* Clique no corpo leva o foco ao prompt; teclado chega ao input pelo Tab normalmente. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
      <div ref={bodyRef} onClick={focusInput} className="h-72 cursor-text overflow-y-auto px-4 py-3 sm:h-80">
        <div role="log" aria-live={autoplayDone ? 'polite' : 'off'} aria-relevant="additions">
          {entries.map((entry) => (
            <div key={entry.id} className="mb-2">
              <div>
                <Prompt />
                <span className="text-fg">{entry.command}</span>
              </div>
              <OutputLines lines={runCommand(entry.command, ctx).lines} />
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
            <label htmlFor="terminal-input" className="sr-only">
              {t.terminal.inputLabel}
            </label>
            <Prompt />
            <input
              ref={inputRef}
              id="terminal-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              autoComplete="off"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="send"
              placeholder={t.terminal.placeholder}
              className="min-w-0 flex-1 bg-transparent text-fg caret-accent placeholder:text-muted/70 focus:outline-none"
            />
          </form>
        )}
      </div>

      <div role="group" aria-label={t.terminal.suggestionsLabel} className="flex gap-2 overflow-x-auto border-t border-line px-3 py-2">
        {SUGGESTIONS.map((cmd) => (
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
