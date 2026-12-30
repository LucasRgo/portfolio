import { caseHref } from '@/content/slugs'
import { AnimatePresence, m } from 'framer-motion'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { RevealGroup, RevealItem } from '@/components/motion/Reveal'
import { useSpotlight } from '@/components/motion/useSpotlight'
import { stackGroups, usedBy } from '@/content/stack'
import { useLocale } from '@/i18n/useLocale'
import { SectionHeading } from './SectionHeading'

const GROUP_ICON: Record<string, string> = { ai: '◆', voice: '◉', backend: '⌘', frontend: '◧', data: '⛁', infra: '☸' }

export function StackSection() {
  const { l, t } = useLocale()
  const [active, setActive] = useState<string>('Go')
  const spotlight = useSpotlight<HTMLDivElement>()
  const uses = usedBy(active)

  return (
    <section id="stack" aria-labelledby="stack-title" className="mx-auto max-w-6xl px-5 py-20">
      <SectionHeading id="stack-title" command="stack --tree" title={t.sections.stack} lead={t.sections.stackLead} />

      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <RevealGroup className="grid gap-4 sm:grid-cols-2">
          {stackGroups.map((group) => (
            <RevealItem key={group.id}>
              <div onPointerMove={spotlight} className="spotlight h-full rounded-2xl border border-line bg-surface p-5">
                <h3 className="flex items-center gap-2 font-mono text-sm text-muted">
                  <span aria-hidden="true" className="text-lg text-accent">
                    {GROUP_ICON[group.id]}
                  </span>
                  {l(group.label)}/
                </h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {group.items.map((item) => {
                    const on = item === active
                    return (
                      <li key={item}>
                        <button
                          type="button"
                          aria-pressed={on}
                          onPointerEnter={() => setActive(item)}
                          onFocus={() => setActive(item)}
                          onClick={() => setActive(item)}
                          className={`rounded-md border px-2.5 py-1 font-mono text-xs transition-all duration-200 ${
                            on
                              ? 'scale-105 border-accent bg-accent text-accent-fg shadow-[0_0_20px_-4px_var(--accent)]'
                              : 'border-line bg-bg/40 text-fg hover:border-accent/60'
                          }`}
                        >
                          {item}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="terminal-glow overflow-hidden rounded-2xl border border-line bg-surface font-mono text-sm">
            <div className="border-b border-line bg-elevated/70 px-4 py-2 text-xs text-muted">
              <span className="text-accent">$</span> grep -rl "{active}" ~/projects
            </div>
            <div aria-live="polite" className="min-h-48 p-4">
              <p className="mb-3 text-xs text-muted">
                {t.sections.stackUsed} <span className="text-accent">{active}</span>:
              </p>
              <AnimatePresence mode="wait" initial={false}>
                <m.ul
                  key={active}
                  className="flex flex-col gap-1.5"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  transition={{ duration: 0.18 }}
                >
                  {uses.length ? (
                    uses.map((use) => (
                      <li key={use.slug} className="flex items-center gap-2">
                        <span className="text-muted">→</span>
                        {use.case ? (
                          <Link to={caseHref(use.slug)} className="text-fg underline decoration-dotted underline-offset-4 hover:text-accent">
                            projects/{use.slug}
                          </Link>
                        ) : (
                          <span className="text-fg">{use.slug}</span>
                        )}
                        <span className="truncate text-xs text-muted">{use.name}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-muted">{t.sections.stackNone}</li>
                  )}
                </m.ul>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
