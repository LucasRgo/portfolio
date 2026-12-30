import type { ReactNode } from 'react'

export type Job = 'tow' | 'support' | 'medical' | 'events' | 'desk' | 'hr' | 'billing'

const INK = '#07100a'

/** Cada profissão tem uma cor e um acessório que se reconhece pelo contorno, mesmo pequeno. */
const KIT: Record<Job, { color: string; gear: (s: number) => ReactNode }> = {
  // Giroflex do guincho.
  tow: {
    color: '#ffc21a',
    gear: (s) => (
      <>
        <path d="M34 4V-6a16 16 0 0 1 32 0V4z" fill={Math.sin(s * 9) > 0 ? '#ff5a36' : '#ffb199'} />
        <rect x="27" y="2" width="46" height="9" rx="3" fill="#fff" />
      </>
    ),
  },
  // Fone com microfone.
  support: {
    color: '#29c5f6',
    gear: () => (
      <g fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round">
        <path d="M5 44V34C5-18 95-18 95 34v10" />
        <path d="M95 62c0 24-12 32-28 32" />
        <path d="M4 44v18M96 44v18" strokeWidth="14" />
      </g>
    ),
  },
  // Touca com a cruz.
  medical: {
    color: '#ff8fb1',
    gear: () => (
      <>
        <path d="M20 12 27-18q23-9 46 0l7 30z" fill="#fff" />
        <path d="M50-16V6M39-5h22" stroke="#e11d48" strokeWidth="8" />
      </>
    ),
  },
  // Ingresso destacável.
  events: {
    color: '#c79bff',
    gear: () => (
      <g transform="rotate(-14 50 -4)">
        <path d="M14-20h72v11a6 6 0 0 0 0 12v11H14V3a6 6 0 0 0 0-12z" fill="#fff" />
        <path d="M64-16V11" stroke="#7c3aed" strokeWidth="4" strokeDasharray="5 4" />
        <path d="m39-14 3.5 7.5 8 .8-6 5.5 1.800 8-7.300-4.200-7.300 4.200 1.800-8-6-5.5 8-.8z" fill="#7c3aed" />
      </g>
    ),
  },
  // Campainha de balcão.
  desk: {
    color: '#3ee68a',
    gear: () => (
      <g fill="#ffd34d">
        <circle cx="50" cy="-19" r="5" />
        <path d="M24 3a26 21 0 0 1 52 0z" />
        <rect x="18" y="3" width="64" height="8" rx="4" fill="#fff" />
      </g>
    ),
  },
  // Crachá pendurado.
  hr: {
    color: '#ff9d5c',
    gear: () => (
      <g transform="rotate(8 82 84)">
        <path d="M82 50v14" stroke="#fff" strokeWidth="6" />
        <rect x="62" y="62" width="40" height="46" rx="6" fill="#fff" stroke={INK} strokeWidth="4" />
        <circle cx="82" cy="77" r="7" fill="#c2410c" />
        <path d="M71 97a11 9 0 0 1 22 0z" fill="#c2410c" />
      </g>
    ),
  },
  // Moeda.
  billing: {
    color: '#e8e05a',
    gear: () => (
      <g>
        <circle cx="50" cy="-8" r="18" fill="#ffd34d" stroke="#fff" strokeWidth="4" />
        <path d="M50-18V2M56-14h-8a4 4 0 0 0 0 8h4a4 4 0 0 1 0 8h-8" fill="none" stroke="#7a5200" strokeWidth="4" strokeLinecap="round" />
      </g>
    ),
  },
}

/** O robô da marca no papel de um agente. `s` move a boca e o piscar; `talking` abre a fala. */
export function AgentBot({ job, s = 0, talking = false, happy = false, className = '' }: { job: Job; s?: number; talking?: boolean; happy?: boolean; className?: string }) {
  const { color, gear } = KIT[job]
  const mouth = talking ? 5 + 10 * Math.abs(Math.sin(s * 11)) : 8.5
  const blink = s % 2.6 > 2.45 ? 0.15 : 1
  return (
    <svg viewBox="-6 -28 112 140" className={`shrink-0 ${className}`} aria-hidden="true">
      <rect x="10.5" y="10.5" width="79" height="79" rx="23" fill={INK} stroke={color} strokeWidth="9" />
      <g fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M31.5 35 40 43.5 31.5 52" />
        {happy && <path d="M36 62q14 13 28 0" />}
      </g>
      <ellipse cx="63" cy="43.5" rx="7.5" ry={7.5 * blink} fill={color} />
      {!happy && <rect x="37" y={64.75 - mouth / 2} width="26" height={mouth} fill={color} />}
      {gear(s)}
    </svg>
  )
}
