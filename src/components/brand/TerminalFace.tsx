import { m } from 'framer-motion'

interface Props {
  className?: string
  /** Pisca o olho redondo uma vez ao montar (desligado com prefers-reduced-motion). */
  blink?: boolean
  title?: string
}

/**
 * Rosto de terminal da marca Sommelier: moldura arredondada, olho em prompt (>),
 * olho redondo preenchido e boca _ reta. Versao inline para permitir a piscada;
 * o arquivo oficial vai em public/brand/face.svg.
 */
export function TerminalFace({ className = 'size-8', blink = false, title }: Props) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <rect x="4" y="9" width="56" height="46" rx="12" stroke="currentColor" strokeWidth="3.5" />
      <path d="M17 24l8 6-8 6" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <m.circle
        cx="44"
        cy="30"
        r="4.5"
        fill="currentColor"
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        initial={false}
        animate={blink ? { scaleY: [1, 0.12, 1] } : undefined}
        transition={{ delay: 0.9, duration: 0.32, times: [0, 0.45, 1], ease: 'easeInOut' }}
      />
      <path d="M26 44h12" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  )
}
