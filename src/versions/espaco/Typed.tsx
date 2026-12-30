import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useInView } from '@/hooks/useInView'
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
  /** Hora em que o texto já tinha começado a se escrever no HTML, antes de a página carregar (scripts/postbuild.mjs). */
  since?: number
  /** Título que abre a página: o texto já nasce inteiro e só a cor do que falta some, para contar na primeira pintura. */
  opening?: boolean
}

const VEIL = 'por-escrever'
const canVeil = typeof Highlight !== 'undefined' && typeof CSS !== 'undefined' && 'highlights' in CSS

const paceOf = (text: string) => Math.min(MS_PER_CHAR, LONGEST / text.length)
const typedBy = (text: string, start: number) => Math.max(0, Math.min(text.length, Math.floor((performance.now() - start) / paceOf(text))))

/**
 * Texto digitado depressa quando aparece na tela, sem cursor: ele é só do terminal, onde dá para escrever. O que falta já ocupa o lugar, só que transparente:
 * nada se move, e o leitor de tela e o buscador recebem o texto inteiro desde o começo.
 */
export function Typed({ opening = false, ...props }: Props) {
  return opening && canVeil ? <Veiled key={props.text} text={props.text} /> : <Line key={props.text} {...props} />
}

function Veiled({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduced = usePrefersReducedMotion()
  useLayoutEffect(() => {
    const node = ref.current?.firstChild
    if (!node || reduced) return
    const range = new Range()
    range.selectNodeContents(node)
    const veil = CSS.highlights.get(VEIL) ?? new Highlight()
    veil.add(range)
    CSS.highlights.set(VEIL, veil)
    const start = performance.now()
    let frame = requestAnimationFrame(function tick() {
      const n = typedBy(text, start)
      range.setStart(node, n)
      if (n < text.length) frame = requestAnimationFrame(tick)
      else veil.delete(range)
    })
    return () => {
      cancelAnimationFrame(frame)
      veil.delete(range)
    }
  }, [text, reduced])
  return <span ref={ref}>{text}</span>
}

function Line({ text, on = true, after = 0, since }: Props) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true })
  const reduced = usePrefersReducedMotion()
  const [count, setCount] = useState(() => (since === undefined ? 0 : typedBy(text, since + after)))
  const going = on && seen && !reduced

  useEffect(() => {
    if (!going) return
    const start = (since ?? performance.now()) + after
    let frame = 0
    const tick = () => {
      const n = typedBy(text, start)
      setCount((c) => Math.max(c, n))
      if (n < text.length) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [going, after, since, text])

  const shown = reduced ? text.length : count
  return (
    <span ref={ref}>
      {text.slice(0, shown)}
      {shown < text.length && <span className="opacity-0">{text.slice(shown)}</span>}
    </span>
  )
}
