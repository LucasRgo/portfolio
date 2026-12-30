import { stackGroups } from '@/content/stack'

/** Faixa de tecnologias rolando em duas direções. Decorativa: a lista real está na seção Stack. */
export function TechMarquee() {
  const items = stackGroups.flatMap((g) => g.items)
  const half = Math.ceil(items.length / 2)
  const rows = [items.slice(0, half), items.slice(half)]

  return (
    <div aria-hidden="true" className="marquee-mask relative overflow-hidden border-y border-line bg-surface/40 py-3 font-mono text-sm">
      {rows.map((row, r) => (
        <div key={r} className={`marquee ${r === 1 ? 'marquee-reverse mt-2' : ''}`} style={{ ['--marquee-duration' as string]: `${46 + r * 8}s` }}>
          {[...row, ...row].map((item, i) => (
            <span key={i} className="flex items-center gap-6 px-3 whitespace-nowrap text-muted">
              <span className={i % 3 === 0 ? 'text-accent' : i % 3 === 1 ? 'text-info' : 'text-fg/80'}>{item}</span>
              <span className="text-line">✦</span>
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}
