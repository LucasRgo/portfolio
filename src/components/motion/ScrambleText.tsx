import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

const GLYPHS = '!<>-_\\/[]{}=+*^?#$%01'

/**
 * Texto que "decodifica" a partir de caracteres aleatórios ao entrar na tela.
 * Leitores de tela recebem o texto final; com movimento reduzido nada anima.
 */
export function ScrambleText({ text, className = '', duration = 700 }: { text: string; className?: string; duration?: number }) {
  const reduced = usePrefersReducedMotion()
  const [output, setOutput] = useState(text)
  const ref = useRef<HTMLSpanElement>(null)
  const played = useRef(false)

  useEffect(() => {
    played.current = false
    setOutput(text)
  }, [text])

  useEffect(() => {
    const el = ref.current
    if (reduced || !el || typeof IntersectionObserver === 'undefined') return
    let frame = 0
    const run = () => {
      played.current = true
      const start = performance.now()
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / duration)
        const revealed = Math.floor(progress * text.length)
        setOutput(
          text
            .split('')
            .map((char, i) => (i < revealed || char === ' ' ? char : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
            .join(''),
        )
        if (progress < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && !played.current) run()
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [duration, reduced, text])

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{output}</span>
    </span>
  )
}
