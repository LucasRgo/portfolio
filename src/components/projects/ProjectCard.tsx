import { Link } from 'react-router-dom'
import { Txt } from '@/components/ui/Txt'
import { ArrowRight, Lock } from '@/components/ui/icons'
import type { Project } from '@/content/types'
import { useLocale } from '@/i18n/useLocale'
import { ArchDiagram } from './ArchDiagram'
import { StatusBadge } from './StatusBadge'

interface Props {
  project: Project
  index: number
  variant?: 'featured' | 'compact'
}

function StackList({ stack }: { stack: string[] }) {
  return (
    <ul className="flex flex-wrap gap-y-1 font-mono text-xs text-muted">
      {stack.map((item, i) => (
        <li key={item} className={i > 0 ? "before:px-2 before:text-line before:content-['/']" : ''}>
          <Txt>{item}</Txt>
        </li>
      ))}
    </ul>
  )
}

function Decisions({ highlights }: { highlights: Project['highlights'] }) {
  const { l, t } = useLocale()
  if (!highlights?.length) return null
  return (
    <div className="relative">
      <p className="mb-2 font-mono text-xs tracking-wide text-muted uppercase">{t.project.decisions}</p>
      <ul className="flex flex-wrap gap-2">
        {highlights.map((h) => (
          <li key={h.pt} className="rounded-md border border-line bg-surface px-2.5 py-1 font-mono text-xs text-fg">
            {l(h)}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Confidential() {
  const { t } = useLocale()
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted" title={t.project.confidentialHint}>
      <Lock size={13} />
      {t.project.confidential}
    </span>
  )
}

export function ProjectCard({ project, index, variant = 'compact' }: Props) {
  const { l, t } = useLocale()
  const name = l(project.name)
  const titleId = `project-${project.slug}`
  const href = `/projects/${project.slug}`
  const featured = variant === 'featured'
  const number = String(index + 1).padStart(2, '0')

  return (
    <article
      aria-labelledby={titleId}
      className={`group relative overflow-hidden rounded-2xl border border-line bg-surface transition-colors duration-200 hover:border-accent/50 ${
        featured ? 'grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]' : 'flex flex-col'
      }`}
    >
      <div className={`flex flex-col gap-5 ${featured ? 'p-6 sm:p-8' : 'h-full p-6'}`}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-xs text-muted">
          <span className="text-accent">{number}</span>
          <span>~/projects/{project.slug}</span>
          {project.status && <StatusBadge status={project.status} />}
        </div>

        <header className="flex flex-col gap-1.5">
          <h3 id={titleId} className={`font-semibold tracking-tight text-fg ${featured ? 'text-3xl sm:text-4xl' : 'text-2xl'}`}>
            <Link to={href} className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-accent">
              {name}
            </Link>
            {project.aka && <span className="ml-2 align-middle text-sm font-normal text-muted">({l(project.aka)})</span>}
          </h3>
          <p className="font-mono text-sm text-muted">
            {l(project.org)} · <Txt>{l(project.category)}</Txt>
          </p>
        </header>

        <p className={`leading-relaxed text-fg/90 ${featured ? 'text-lg' : ''}`}>
          <Txt>{l(project.summary)}</Txt>
        </p>

        <dl className="grid gap-x-5 gap-y-2.5 text-sm sm:grid-cols-[max-content_minmax(0,1fr)]">
          <dt className="font-mono text-muted">{t.project.role}</dt>
          <dd className="text-fg">{l(project.role)}</dd>
          {featured &&
            project.facts?.map((fact) => (
              <div key={fact.label.pt} className="contents">
                <dt className="font-mono text-muted">{l(fact.label)}</dt>
                <dd className="text-fg">
                  <Txt>{l(fact.value)}</Txt>
                </dd>
              </div>
            ))}
        </dl>

        <div className="mt-auto flex flex-col gap-4 border-t border-line pt-4">
          <StackList stack={project.stack} />
          <div className="flex flex-wrap items-center justify-between gap-3">
            {project.confidential ? <Confidential /> : <span />}
            <span aria-hidden="true" className="inline-flex items-center gap-1.5 font-mono text-sm text-accent">
              {t.project.openCase}
              <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" />
            </span>
          </div>
        </div>
      </div>

      {featured && (
        <div className="relative flex flex-col justify-center gap-6 border-t border-line bg-bg/50 p-6 sm:p-8 lg:border-t-0 lg:border-l">
          <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0 opacity-50" />
          {project.diagram && (
            <div className="pointer-events-none relative hidden sm:block">
              <ArchDiagram diagram={project.diagram} />
            </div>
          )}
          <Decisions highlights={project.highlights} />
        </div>
      )}
    </article>
  )
}
