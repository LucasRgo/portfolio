import { useInView } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { TerminalFace } from '@/components/brand/TerminalFace'
import { SCENE_END, SCENE_START, beats, slogan } from '@/content/story'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useLocale } from '@/i18n/useLocale'

/** Parte da rolagem que conduz a cena; o resto é o fecho com o slogan. */
const SCENE_SHARE = 0.84
/** Instante mostrado parado com prefers-reduced-motion: o robô puxa e a trava segura. */
const STILL = 8.8

const isPortrait = () => typeof window !== 'undefined' && window.innerWidth < window.innerHeight * 0.8

/**
 * O caixa do Sommelier: a rolagem é o relógio da cena. A cena roda num iframe próprio
 * (public/cenas/caixa) e só recebe o segundo em que deve estar.
 */
export function GuardStory() {
  const { l, locale, t } = useLocale()
  const reduced = usePrefersReducedMotion()
  const section = useRef<HTMLElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const near = useInView(section, { once: true, margin: '100% 0px' })
  const [portrait, setPortrait] = useState(isPortrait)
  const [step, setStep] = useState(0)

  const sync = useCallback(() => {
    const el = section.current
    if (!el || reduced) return
    const box = el.getBoundingClientRect()
    const p = Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - window.innerHeight)))
    const time = SCENE_START + Math.min(1, p / SCENE_SHARE) * (SCENE_END - SCENE_START)
    frame.current?.contentWindow?.postMessage({ cenaTempo: time }, window.location.origin)
    setStep(p > SCENE_SHARE ? beats.length : beats.findIndex((b) => time <= b.until))
  }, [reduced])

  useEffect(() => {
    const onResize = () => {
      setPortrait(isPortrait())
      sync()
    }
    const onReady = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.data?.cenaPronta) sync()
    }
    sync()
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', onResize)
    window.addEventListener('message', onReady)
    return () => {
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('message', onReady)
    }
  }, [sync])

  const src = `/cenas/caixa/index.html?lang=${locale}&t=${reduced ? STILL : SCENE_START}${portrait ? '&formato=vertical' : ''}`
  const scene = near && (
    <iframe
      ref={frame}
      key={src}
      src={src}
      title={t.story.scene}
      tabIndex={-1}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full border-0"
    />
  )

  if (reduced) {
    return (
      <section ref={section} id="guard" aria-labelledby="guard-title" className="mx-auto max-w-6xl px-5 py-16">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-line bg-surface sm:aspect-video">{scene}</div>
        <ol className="mt-6 grid gap-2 text-lg text-fg">
          {beats.map((b) => (
            <li key={b.text.en}>{l(b.text)}</li>
          ))}
        </ol>
        <h2 id="guard-title" className="mt-6 text-3xl font-semibold tracking-tight sm:text-5xl">
          {l(slogan)}
        </h2>
      </section>
    )
  }

  const done = step === beats.length
  return (
    <section ref={section} id="guard" aria-labelledby="guard-title" className="relative h-[460vh]">
      <div className="sticky top-0 h-svh overflow-hidden bg-surface">
        {scene}
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-bg to-transparent" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-bg via-bg/70 to-transparent" />

        <ol className="absolute inset-x-0 bottom-[8svh] mx-auto grid max-w-5xl px-5 text-center">
          {beats.map((b, i) => (
            <li
              key={b.text.en}
              className="text-2xl leading-tight font-semibold tracking-tight text-balance text-fg transition duration-500 [grid-area:1/1] sm:text-4xl"
              style={{ opacity: i === step ? 1 : 0, transform: `translateY(${i === step ? 0 : i < step ? -16 : 16}px)` }}
            >
              {l(b.text)}
            </li>
          ))}
        </ol>

        <div
          className="absolute inset-0 grid place-content-center justify-items-center gap-6 bg-bg/95 px-5 text-center transition-opacity duration-700"
          style={{ opacity: done ? 1 : 0 }}
        >
          <TerminalFace key={String(done)} blink={done} className="size-20 text-accent sm:size-28" />
          <h2 id="guard-title" className="max-w-4xl text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-6xl">
            {l(slogan)}
          </h2>
          <p className="max-w-xl text-lg text-balance text-muted">{t.story.bridge}</p>
        </div>
      </div>
    </section>
  )
}
