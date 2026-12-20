import { Link } from 'react-router-dom'
import type { Line, Tone } from './commands'

const TONE: Record<Tone, string> = {
  fg: 'text-fg',
  muted: 'text-muted',
  accent: 'text-accent',
  info: 'text-info',
  warn: 'text-warn',
  danger: 'text-danger',
  heading: 'font-semibold text-fg',
}

export function Prompt() {
  return (
    <span aria-hidden="true" className="select-none">
      <span className="text-accent">lucas@fedora</span>
      <span className="text-muted">:</span>
      <span className="text-info">~</span>
      <span className="text-muted">{"$\u00a0"}</span>
    </span>
  )
}

export function OutputLines({ lines }: { lines: Line[] }) {
  return (
    <>
      {lines.map((line, i) => (
        <div key={i} className="whitespace-pre-wrap break-words">
          {line.map((seg, j) => {
            const cls = TONE[seg.tone ?? 'fg']
            if (seg.to) {
              return (
                <Link key={j} to={seg.to} className={`${cls} underline decoration-dotted underline-offset-4 hover:decoration-solid`}>
                  {seg.text}
                </Link>
              )
            }
            if (seg.href) {
              const external = !seg.href.startsWith('mailto:')
              return (
                <a
                  key={j}
                  href={seg.href}
                  className={`${cls} underline decoration-dotted underline-offset-4 hover:decoration-solid`}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {seg.text}
                </a>
              )
            }
            return (
              <span key={j} className={cls}>
                {seg.text}
              </span>
            )
          })}
        </div>
      ))}
    </>
  )
}
