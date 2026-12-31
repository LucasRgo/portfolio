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
 * mesmo desenho do arquivo oficial, public/brand/face.svg.
 */
export function TerminalFace({ className = 'size-8', blink = false, title }: Props) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <rect x="10.5" y="10.5" width="79" height="79" rx="23" stroke="currentColor" strokeWidth="9" />
      <path d="M31.5 35L40 43.5L31.5 52" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <m.circle
        cx="63"
        cy="43.5"
        r="7.5"
        fill="currentColor"
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        initial={false}
        animate={blink ? { scaleY: [1, 0.12, 1] } : undefined}
        transition={{ delay: 0.9, duration: 0.32, times: [0, 0.45, 1], ease: 'easeInOut' }}
      />
      <path d="M37 64.75h26" stroke="currentColor" strokeWidth="8.5" />
    </svg>
  )
}
