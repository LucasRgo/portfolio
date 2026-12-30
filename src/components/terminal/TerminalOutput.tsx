import { useContext } from 'react'
import { Link } from 'react-router-dom'
import { CLASSIC_HOME, HomeContext } from '@/components/layout/home'
import { HOST, type Line, type Tone } from './commands'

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
      <span className="text-accent">lucas@{HOST}</span>
      <span className="text-muted">:</span>
      <span className="text-info">~</span>
      <span className="text-muted">{"$\u00a0"}</span>
    </span>
  )
}

export function OutputLines({ lines, onRun }: { lines: Line[]; onRun?: (command: string) => void }) {
  const home = useContext(HomeContext)
  return (
    <>
      {lines.map((line, i) => (
        <div key={i} className="whitespace-pre-wrap break-words">
          {line.map((seg, j) => {
            const cls = TONE[seg.tone ?? 'fg']
            if (seg.run && onRun) {
              const command = seg.run
              return (
                <button
                  key={j}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onRun(command)
                  }}
                  className={`${cls} underline decoration-dotted underline-offset-4 hover:decoration-solid`}
                >
                  {seg.text}
                </button>
              )
            }
            // A lista já está na tela; nesse visual não há seção para onde ir.
            if (seg.to && !(home !== CLASSIC_HOME && (seg.to === '/#stack' || seg.to === '/#testimonials'))) {
              return (
                <Link key={j} to={seg.to.replace(/^\/#/, `${home}#`)} className={`${cls} underline decoration-dotted underline-offset-4 hover:decoration-solid`}>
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
