import { RevealGroup, RevealItem } from '@/components/motion/Reveal'
import { Txt } from '@/components/ui/Txt'
import { lab } from '@/content/lab'
import { hasPlaceholder } from '@/content/placeholder'
import { useLocale } from '@/i18n/useLocale'
import { SectionHeading } from './SectionHeading'

const GLYPH: Record<string, string> = { tddorchestrator: '⟳', financelab: '▤', kelly: 'ƒ(x)' }

export function LabSection() {
  const { l, t } = useLocale()
  return (
    <section id="lab" aria-labelledby="lab-title" className="mx-auto max-w-6xl px-5 py-20">
      <SectionHeading id="lab-title" command="ps aux | grep lab" title={t.sections.lab} lead={t.sections.labLead} />
      <RevealGroup as="ul" className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {lab.map((entry, i) => (
          <RevealItem as="li" key={entry.slug}>
            <article className="group relative flex h-full flex-col gap-3 overflow-hidden rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-accent/50">
              <div className="flex items-center justify-between font-mono text-xs text-muted">
                <span>PID {2000 + i * 7}</span>
                <span className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="size-1.5 animate-pulse rounded-full bg-accent" />
                  running
                </span>
              </div>
              <span aria-hidden="true" className="font-mono text-3xl text-accent transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                {GLYPH[entry.slug] ?? '◆'}
              </span>
              <h3 className="text-lg font-semibold text-fg">{l(entry.name)}</h3>
              <p className="text-sm leading-relaxed text-muted">{l(entry.summary)}</p>
              {entry.stack.length > 0 && <p className="mt-auto font-mono text-[11px] text-muted">{entry.stack.join(' · ')}</p>}
              {entry.href &&
                (hasPlaceholder(entry.href) ? (
                  <p className="text-xs">
                    <Txt>{entry.href}</Txt>
                  </p>
                ) : (
                  <a href={entry.href} target="_blank" rel="noopener noreferrer" className="font-mono text-xs text-accent hover:underline">
                    ↗ {entry.href.replace(/^https?:\/\//, '')}
                  </a>
                ))}
            </article>
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  )
}
