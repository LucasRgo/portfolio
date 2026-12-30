import { useEffect, useState, type CSSProperties } from 'react'
import { Portrait } from '@/components/brand/Portrait'
import { banner } from '@/content/banner'
import { HOST } from '@/content/host'
import { profile } from '@/content/profile'
import { projects } from '@/content/projects'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useLocale } from '@/i18n/useLocale'
import { themeLabel } from '@/theme/themes'
import { useTheme } from '@/theme/useTheme'
import type { RichId } from './commands'

const delay = (i: number, d = 0) => ({ '--i': i, '--d': `${d}ms` }) as CSSProperties

/** neofetch: informações ao lado do retrato. No hero (compact) a foto já está fora do terminal. */
function Neofetch({ compact }: { compact: boolean }) {
  const { l, t } = useLocale()
  const { theme } = useTheme()
  const reduced = usePrefersReducedMotion()
  const [revealed, setRevealed] = useState(reduced)
  const n = t.terminal.neofetch

  useEffect(() => {
    if (reduced || compact) return
    const id = setTimeout(() => setRevealed(true), 1900)
    return () => clearTimeout(id)
  }, [compact, reduced])

  const rows: Array<[string, string]> = [
    ['role', l(profile.role)],
    ['@', profile.company],
    [n.focusLabel, n.focus],
    ['langs', n.langs],
    ['loc', l(profile.location)],
    ...(compact ? [] : [[n.theme, themeLabel(theme)] as [string, string]]),
  ]

  const info = (
    <div className="min-w-0">
      {!compact && (
        <>
          <p className="rise-in text-lg font-semibold" style={delay(0, 300)}>
            <span className="text-accent">lucas</span>
            <span className="text-muted">@</span>
            <span className="text-fg">{HOST}</span>
          </p>
          <p aria-hidden="true" className="rise-in text-muted" style={delay(1, 300)}>
            ────────────
          </p>
        </>
      )}
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-0.5">
        {rows.map(([k, v], i) => (
          <div key={k} className="contents">
            <dt className="rise-in text-accent" style={delay(i + 2, compact ? 0 : 300)}>
              {k}
            </dt>
            <dd className="rise-in min-w-0 text-fg" style={delay(i + 2, compact ? 0 : 300)}>
              {v}
            </dd>
          </div>
        ))}
      </dl>
      {!compact && (
        <p aria-hidden="true" className="rise-in mt-2 flex gap-1" style={delay(rows.length + 2, 300)}>
          {['bg-accent', 'bg-info', 'bg-warn', 'bg-danger', 'bg-muted', 'bg-fg'].map((c) => (
            <span key={c} className={`h-3 w-6 rounded-sm ${c}`} />
          ))}
        </p>
      )}
    </div>
  )

  if (compact) return <div className="my-2">{info}</div>
  return (
    <div className="my-3 grid gap-4 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:items-center sm:gap-7">
      <Portrait revealed={revealed} sizes="152px" className="aspect-[4/5] w-36 rounded-lg sm:w-full" />
      {info}
    </div>
  )
}

/** Texto que se digita sozinho; sem animação, aparece inteiro. */
function useTyped(text: string, start: number) {
  const reduced = usePrefersReducedMotion()
  const [count, setCount] = useState(reduced ? text.length : 0)
  useEffect(() => {
    if (reduced) return
    let i = 0
    let id: ReturnType<typeof setTimeout>
    const step = () => {
      i += 1
      setCount(i)
      if (i < text.length) id = setTimeout(step, 28 + Math.random() * 30)
    }
    id = setTimeout(step, start)
    return () => clearTimeout(id)
  }, [reduced, start, text])
  return text.slice(0, count)
}

// glifos sem versão emoji, para ficarem na cor do tema
const CHIP_GLYPHS = ['∿', '✆', 'ƒ()', '⛨', '✓']

/** Banner AI AGENTS em blocos, frase digitada e os chips do que eles fazem. */
function Mission() {
  const { l, t } = useLocale()
  const rows = banner('AI AGENTS')
  const cols = Math.max(...rows.map((r) => r.length))
  const line = l(profile.mission)
  const typed = useTyped(line, 900)

  return (
    <div className="my-2 [container-type:inline-size]">
      <p className="sr-only">
        AI agents {line}
      </p>
      <pre
        aria-hidden="true"
        className="print-right w-fit leading-[1.05] text-accent text-glow"
        style={{ fontSize: `min(calc(100cqw / ${cols} / 0.62), var(--banner, 18px))` }}
      >
        {rows.join('\n')}
      </pre>
      <p aria-hidden="true" className="mt-3 min-h-[1.3em] text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
        {typed}
        {typed.length < line.length && <span className="cursor-blink ml-1 inline-block h-[0.9em] w-[0.45em] translate-y-[0.1em] bg-accent" />}
      </p>
      <ul className="mission-chips mt-4 flex flex-wrap gap-2">
        {t.hero.chips.map((chip, i) => (
          <li
            key={chip}
            className="rise-in flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs text-accent sm:text-sm"
            style={delay(i, 900 + line.length * 40)}
          >
            <span aria-hidden="true">{CHIP_GLYPHS[i]}</span>
            {chip}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** `ls` da home como blocos grandes: cada um roda o comando que leva até a seção. */
function Home({ onRun }: { onRun?: (command: string) => void }) {
  const { t } = useLocale()
  const tiles = [
    { name: 'agents/', run: 'cd agents', glyph: '◉', note: `10+ ${t.hero.tiles.agents}`, primary: true },
    { name: 'projects/', run: 'cd projects', glyph: '▣', note: `${projects.length} ${t.hero.tiles.projects}` },
    { name: 'stack/', run: 'cd stack', glyph: '⌘', note: t.hero.tiles.stack },
    { name: 'resume.pdf', run: 'resume', glyph: '≡', note: t.hero.tiles.resume },
    { name: 'contact.txt', run: 'cd contact', glyph: '@', note: t.hero.tiles.contact },
  ]
  return (
    <ul className="my-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
      {tiles.map((tile, i) => (
        <li key={tile.name} className="rise-in" style={delay(i)}>
          <button
            type="button"
            disabled={!onRun}
            onClick={(e) => {
              e.stopPropagation()
              onRun?.(tile.run)
            }}
            className={`group flex w-full flex-col items-start gap-1 rounded-lg border px-3 py-2.5 text-left transition-[border-color,background-color,transform] hover:-translate-y-0.5 ${
              tile.primary ? 'border-accent/60 bg-accent/15 hover:bg-accent/25' : 'border-line bg-bg/40 hover:border-accent/60'
            }`}
          >
            <span aria-hidden="true" className="text-xl leading-none text-accent">
              {tile.glyph}
            </span>
            <span className="text-sm font-semibold text-fg group-hover:text-accent sm:text-base">{tile.name}</span>
            <span className="text-[11px] text-muted">{tile.note}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}

export function RichOutput({ id, onRun, compact = false }: { id: RichId; onRun?: (command: string) => void; compact?: boolean }) {
  if (id === 'neofetch') return <Neofetch compact={compact} />
  if (id === 'mission') return <Mission />
  return <Home onRun={onRun} />
}
