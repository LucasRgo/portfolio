import './scene.css'
import { useInView } from 'framer-motion'
import { useCallback, useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useLocale } from '@/i18n/useLocale'

/**
 * Um quadro vivo: recorta a cena do caixa (public/cenas/caixa) e toca só o trecho dela quando o
 * quadro entra na tela, e de novo quando o ponteiro passa.
 */
export function Scene({ from, to, zoom = 1, x = 50, y = 50, alt }: { from: number; to: number; zoom?: number; x?: number; y?: number; alt: string }) {
  const { locale } = useLocale()
  const reduced = usePrefersReducedMotion()
  const box = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const near = useInView(box, { once: true, margin: '60% 0px' })
  const seen = useInView(box, { once: true, amount: 0.55 })
  const running = useRef(0)

  const play = useCallback(() => {
    if (reduced) return
    cancelAnimationFrame(running.current)
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(to, from + (now - start) / 1000)
      frame.current?.contentWindow?.postMessage({ cenaTempo: t }, window.location.origin)
      if (t < to) running.current = requestAnimationFrame(tick)
    }
    running.current = requestAnimationFrame(tick)
  }, [from, reduced, to])

  useEffect(() => {
    if (!seen) return
    const wait = window.setTimeout(play, 350)
    return () => {
      window.clearTimeout(wait)
      cancelAnimationFrame(running.current)
    }
  }, [seen, play])

  return (
    <div ref={box} role="img" aria-label={alt} className="hq-scene" onPointerEnter={(e) => e.pointerType === 'mouse' && play()}>
      {near && (
        <iframe
          ref={frame}
          src={`/cenas/caixa/index.html?cheio&lang=${locale}&t=${reduced ? to : from}`}
          title={alt}
          tabIndex={-1}
          aria-hidden="true"
          style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%`, left: `${(1 - zoom) * x}%`, top: `${(1 - zoom) * y}%` }}
        />
      )}
    </div>
  )
}
