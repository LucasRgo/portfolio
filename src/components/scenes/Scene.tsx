import type { CSSProperties, ReactNode } from 'react'
import type { L10n } from '@/content/types'
import { useLocale } from '@/i18n/useLocale'
import { ease, span, useTimeline, type Timeline } from './useTimeline'

export interface Brand {
  name: string
  /** Sem logo, o nome aparece como comando de terminal. */
  logo?: string
  /** O logo é só o símbolo: o nome aparece escrito ao lado. */
  symbol?: boolean
  /** Marca escrita, no lugar do logo. */
  mark?: ReactNode
  /** Gradiente de fundo da marca (as mesmas cores do totem). */
  from: string
  to: string
  glow: string
}

export interface Shot {
  /** A ideia do plano, em uma frase curta. `*trecho*` sai na cor da marca. */
  say: L10n
  ms: number
}

export interface SceneProps {
  className?: string
  /** A cena está de frente para quem vê. No voo dos projetos, só uma está. */
  active?: boolean
}

const SAMPLE: L10n = { pt: 'dados de exemplo', en: 'sample data' }
const PAUSE: L10n = { pt: 'Pausar a animação', en: 'Pause the animation' }
const PLAY: L10n = { pt: 'Tocar a animação', en: 'Play the animation' }

/**
 * Moldura das cenas: um vídeo curto que explica um sistema. Traz o fundo, a marca e o selo de dados
 * de exemplo; clicar em qualquer ponto pausa e retoma. O palco mede tudo em `em`, que acompanha a
 * largura (27em de lado a lado), então o quadro é o mesmo no celular e no computador.
 */
export function Scene({
  brand,
  shots,
  label,
  children,
  className = '',
  active,
  still,
}: SceneProps & {
  brand: Brand
  shots: Shot[]
  label: L10n
  children: (tl: Timeline) => ReactNode
  /** Plano mostrado parado com movimento reduzido (padrão: o último). */
  still?: number
}) {
  const { l } = useLocale()
  const tl = useTimeline(
    shots.map((s) => s.ms),
    active,
    still,
  )

  const style = {
    '--glow': brand.glow,
    background: `radial-gradient(120% 90% at 85% 0%, color-mix(in oklab, ${brand.glow} 22%, transparent), transparent 60%), linear-gradient(160deg, ${brand.from}, ${brand.to} 75%)`,
  } as CSSProperties

  return (
    <div
      ref={tl.ref}
      role="group"
      aria-label={`${brand.name}: ${l(label)}`}
      data-playing={tl.playing}
      data-shot={tl.shot}
      className={`@container relative isolate mx-auto aspect-[16/11] w-full max-w-[52rem] overflow-hidden rounded-xl border border-white/10 font-sans text-white shadow-[0_20px_60px_-30px_var(--glow)] ${className}`}
      style={style}
    >
      <p className="sr-only">{shots.map((s) => l(s.say).replaceAll('*', '')).join(' ')}</p>

      <div className="absolute inset-0 flex flex-col text-[3.7cqw] leading-tight">
        <div className="relative z-10 flex h-[2.7em] shrink-0 items-center justify-between px-[1.1em] pt-[.5em]">
          {brand.logo ? (
            <span className="flex items-center gap-[.4em]">
              <img
                src={brand.logo}
                alt={brand.symbol ? '' : brand.name}
                className="h-[1.5em] w-auto"
                style={brand.symbol ? { filter: `drop-shadow(0 0 6px ${brand.glow}) brightness(1.6)` } : undefined}
                draggable={false}
              />
              {brand.symbol && <b className="font-semibold tracking-tight">{brand.name}</b>}
            </span>
          ) : (
            (brand.mark ?? (
              <span className="font-mono text-white/85">
                <span className="text-(--glow)">$</span> {brand.name}
              </span>
            ))
          )}
          <span className="rounded-full bg-black/40 px-[.7em] py-[.15em] font-mono text-[min(1em,.8rem)] text-white/75">{l(SAMPLE)}</span>
        </div>
        <div className="relative min-h-0 flex-1" aria-hidden="true">
          {children(tl)}
        </div>
      </div>

      {!tl.reduced && (
        <button
          type="button"
          onClick={tl.toggle}
          aria-label={l(tl.paused ? PLAY : PAUSE)}
          className="absolute inset-0 z-20 grid cursor-pointer place-items-center rounded-xl focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-(--glow)"
        >
          {tl.paused && (
            <span className="grid size-14 place-items-center rounded-full bg-black/60">
              <svg viewBox="0 0 10 10" className="size-5" fill="currentColor" aria-hidden="true">
                <path d="M2 1l7 4-7 4z" />
              </svg>
            </span>
          )}
        </button>
      )}
    </div>
  )
}

/**
 * Um plano do vídeo. Entra com a câmera avançando e sai passando por ela; fora da sua hora, não
 * existe. O conteúdo recebe os segundos desde o começo do plano e o progresso dele, de 0 a 1.
 */
export function Act({ tl, at, children, className = '' }: { tl: Timeline; at: number; children: ReactNode | ((s: number, t: number) => ReactNode); className?: string }) {
  const s = tl.since(at)
  // O primeiro quadro já está pronto quando a cena chega.
  const enter = at === 0 && tl.cycle === 0 ? 1 : ease(span(s, 0.15, 0.6))
  const exit = span(s, tl.length(at), tl.length(at) + 0.25)
  if (enter === 0 || exit === 1) return null
  return (
    <div className={`absolute inset-0 ${className}`} style={{ opacity: enter * (1 - exit), transform: `scale(${0.9 + enter * 0.1 + exit * 0.12})` }}>
      {typeof children === 'function' ? children(s, span(s, 0, tl.length(at))) : children}
    </div>
  )
}

/** A fala do plano (`div`, para o estilo dos parágrafos da página não mexer nela): texto grande que entra palavra por palavra. `*trecho*` sai na cor da marca. */
export function Say({ text, s = 9, className = 'text-[1.7em]' }: { text: L10n; s?: number; className?: string }) {
  const { l } = useLocale()
  const words = l(text)
    .split('*')
    .flatMap((part, i) => part.split(' ').filter(Boolean).map((word) => ({ word, hot: i % 2 === 1 })))
  return (
    <div className={`font-mono leading-[1.12] font-extrabold tracking-[-.055em] text-balance ${className}`}>
      {words.map(({ word, hot }, i) => {
        const p = ease(span(s, 0.2 + i * 0.07, 0.55 + i * 0.07))
        return (
          <span key={i}>
            <span className={`inline-block ${hot ? 'text-(--glow)' : ''}`} style={{ opacity: p, transform: `translateY(${(1 - p) * 0.5}em)` }}>
              {word}
            </span>{' '}
          </span>
        )
      })}
    </div>
  )
}

/** As falas de todos os planos no topo do quadro, uma por vez. */
export function Says({ tl, shots, className = 'px-[.65em] text-[1.7em]' }: { tl: Timeline; shots: Shot[]; className?: string }) {
  return shots.map((shot, i) => (
    <Act key={i} tl={tl} at={i}>
      {(s) => <Say text={shot.say} s={i === 0 && tl.cycle === 0 ? undefined : s} className={className} />}
    </Act>
  ))
}

/** Surge no segundo `at`, com um leve salto. */
export function Pop({ s, at, children, className = '', style }: { s: number; at: number; children?: ReactNode; className?: string; style?: CSSProperties }) {
  const p = ease(span(s, at, at + 0.35))
  return (
    <div className={className} style={{ ...style, opacity: p, transform: `translateY(${(1 - p) * 0.8}em) scale(${0.85 + p * 0.15})` }}>
      {children}
    </div>
  )
}

export function Person({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <circle cx="12" cy="8" r="4.6" />
      <path d="M2.8 23c.4-5.6 4.2-8.6 9.2-8.6s8.800 3 9.2 8.6z" />
    </svg>
  )
}
