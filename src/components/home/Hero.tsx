import { m, useInView } from 'framer-motion'
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { Portrait } from '@/components/brand/Portrait'
import { useSpotlight } from '@/components/motion/useSpotlight'
import { Terminal } from '@/components/terminal/Terminal'
import { profile } from '@/content/profile'
import { BOOT_DONE } from '@/fx/BootScreen'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useLocale } from '@/i18n/useLocale'

const NOISE = '01<>/_$#*%&=+-'

const REPEAT_MS = 7000

/**
 * O nome "decodifica": cada letra sorteia símbolos e trava no lugar, da esquerda para a direita.
 * Roda ao montar, de novo quando a tela de boot some e sozinho a cada poucos segundos enquanto o
 * nome está na tela e a aba está visível.
 */
function useDecode(text: string, ref: RefObject<HTMLElement | null>) {
  const reduced = usePrefersReducedMotion()
  const inView = useInView(ref)
  const [run, setRun] = useState(0)
  const [out, setOut] = useState(reduced ? text : text.replace(/\S/g, ' '))

  useEffect(() => {
    if (reduced) return
    const replay = () => setRun((r) => r + 1)
    window.addEventListener(BOOT_DONE, replay)
    return () => window.removeEventListener(BOOT_DONE, replay)
  }, [reduced])

  useEffect(() => {
    if (reduced || !inView) return
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') setRun((r) => r + 1)
    }, REPEAT_MS)
    return () => window.clearInterval(id)
  }, [reduced, inView])

  useEffect(() => {
    if (reduced) return
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const locked = Math.floor((now - start - 120) / 55)
      setOut(
        [...text]
          .map((ch, i) => (ch === ' ' || i < locked ? ch : i < locked + 6 ? NOISE[Math.floor(Math.random() * NOISE.length)]! : run ? ch : ' '))
          .join(''),
      )
      if (locked < text.length) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [reduced, text, run])

  return out
}

/** Cada letra ocupa o espaço da letra final: a quebra de linha não pula durante a animação. */
function Decoded({ final, shown }: { final: string; shown: string }) {
  let offset = 0
  return final.split(' ').map((word, w) => {
    const start = offset
    offset += word.length + 1
    return (
      <span key={w}>
        {w > 0 && ' '}
        <span className="inline-block whitespace-nowrap">
          {[...word].map((ch, i) => {
            const now = shown[start + i] ?? ch
            return (
              <span key={i} className="relative inline-block">
                <span className={now === ch ? '' : 'invisible'}>{ch}</span>
                {now !== ch && <span className="absolute inset-0 text-center text-accent">{now}</span>}
              </span>
            )
          })}
        </span>
      </span>
    )
  })
}

export function Hero() {
  const { l, t } = useLocale()
  const spotlight = useSpotlight<HTMLElement>()
  const titleRef = useRef<HTMLHeadingElement>(null)
  const name = useDecode(profile.name, titleRef)
  // A foto começa em ASCII e se revela quando o neofetch é enviado no terminal.
  const [revealed, setRevealed] = useState(false)
  const onCommand = useCallback((command: string) => {
    if (/^(neo|fast)fetch\b/.test(command)) setRevealed(true)
  }, [])

  return (
    <section id="top" aria-labelledby="hero-title" onPointerMove={spotlight} className="spotlight relative isolate overflow-hidden">
      <div aria-hidden="true" className="bg-grid absolute inset-0 -z-10 opacity-70" />
      <m.div
        aria-hidden="true"
        className="absolute -top-40 left-1/4 -z-10 h-96 w-[36rem] rounded-full opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(closest-side, var(--accent), transparent)' }}
        animate={{ x: [0, 60, -30, 0], y: [0, 30, 10, 0], scale: [1, 1.1, 0.95, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Celular: nome, foto, terminal. Desktop: foto à esquerda na altura toda; nome e terminal à direita. */}
      <div className="mx-auto grid max-w-6xl gap-6 px-5 pt-8 pb-16 [grid-template-areas:'name'_'photo'_'term'] sm:pt-10 lg:h-[clamp(40rem,calc(100svh-3.5rem),62rem)] lg:pt-7 lg:pb-11 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-x-10 lg:[grid-template-areas:'photo_name'_'photo_term']">
        <Portrait
          revealed={revealed}
          sizes="(min-width: 1024px) 420px, 92vw"
          className="h-60 rounded-2xl [grid-area:photo] sm:h-96 lg:h-auto"
          caption={
            <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center gap-2 bg-gradient-to-t from-bg/90 to-transparent px-4 pt-10 pb-3 font-mono text-xs text-fg">
              <span aria-hidden="true" className="size-1.5 animate-pulse rounded-full bg-accent" />
              {l(profile.location)}
            </figcaption>
          }
        />
        <h1
          ref={titleRef}
          id="hero-title"
          aria-label={profile.name}
          className="glitch-hover self-end text-[2.9rem] leading-[1.02] font-semibold tracking-tight text-fg [grid-area:name] sm:text-7xl lg:text-[4.2rem] xl:text-[4.8rem]"
        >
          <span aria-hidden="true">
            <Decoded final={profile.name} shown={name} />
          </span>
        </h1>
        <m.div
          className="flex min-h-0 flex-col [grid-area:term]"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}
        >
          <Terminal className="min-h-0 lg:flex-1" onCommand={onCommand} />
        </m.div>
      </div>

      <a
        href="#agents"
        aria-hidden="true"
        tabIndex={-1}
        className="absolute bottom-3 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 font-mono text-[11px] text-muted hover:text-accent lg:flex"
      >
        {t.hero.scroll}
        <m.span animate={{ y: [0, 6, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>
          ↓
        </m.span>
      </a>
    </section>
  )
}
