import { useInView } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

/** Título curto ou parágrafo longo, ninguém espera mais do que isto. */
const LONGEST = 650
const MS_PER_CHAR = 24

interface Props {
  text: string
  /** Só começa a digitar quando ligado e na tela. */
  on?: boolean
  /** Espera, em ms, para um bloco se escrever de cima para baixo. */
  after?: number
}

/**
 * Texto digitado depressa quando aparece na tela, sem cursor: ele é só do terminal, onde dá para escrever. O que falta já ocupa o lugar, só que transparente:
 * nada se move, e o leitor de tela e o buscador recebem o texto inteiro desde o começo.
 */
export function Typed(props: Props) {
  return <Line key={props.text} {...props} />
}

function Line({ text, on = true, after = 0 }: Props) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true })
  const reduced = usePrefersReducedMotion()
  const [count, setCount] = useState(0)
  const going = on && seen && !reduced

  useEffect(() => {
    if (!going) return
    const start = performance.now() + after
    const pace = Math.min(MS_PER_CHAR, LONGEST / text.length)
    let frame = 0
    const tick = () => {
      const n = Math.max(0, Math.min(text.length, Math.floor((performance.now() - start) / pace)))
      setCount((c) => Math.max(c, n))
      if (n < text.length) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [going, after, text])

  const shown = reduced ? text.length : count
  return (
    <span ref={ref}>
      {text.slice(0, shown)}
      {shown < text.length && <span className="opacity-0">{text.slice(shown)}</span>}
    </span>
  )
}
