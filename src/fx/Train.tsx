import { useEffect } from 'react'

const TRAIN = [
  '    _||_                                                   ',
  '   |    |_______________   ________________   _____________ ',
  '   | [] |   lucas.dev   | |   projects/    | |   lab/      |',
  '  _|____|_______________|_|________________|_|_____________|_',
  ' /__O===O===O_____O===O___O===O______O===O___O===O_____O===O\\',
]

/** O trem do `sl` atravessando a tela. */
export function Train({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 6200)
    return () => window.clearTimeout(timer)
  }, [onDone])

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 bottom-16 z-[75] overflow-hidden">
      <pre className="train-run w-max font-mono text-[11px] leading-[1.15] text-accent drop-shadow-[0_0_6px_var(--accent)] sm:text-sm">
        <span className="train-smoke block text-muted">{'  (@@)  ( )  (@)  ()   @@   O    @    O'}</span>
        {TRAIN.join('\n')}
      </pre>
    </div>
  )
}
