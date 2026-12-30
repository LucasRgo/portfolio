import { caseHref } from '@/content/slugs'
import { Link } from 'react-router-dom'
import { CountUp } from '@/components/motion/CountUp'
import { useSpotlight } from '@/components/motion/useSpotlight'
import { Txt } from '@/components/ui/Txt'
import { ArrowRight, Lock } from '@/components/ui/icons'
import type { IllustrationId, Project, Stat } from '@/content/types'
import { useLocale } from '@/i18n/useLocale'
import { ArchDiagram } from './ArchDiagram'
import { ProjectVisual } from './ProjectVisual'
import { StatusBadge } from './StatusBadge'

interface Props {
  project: Project
  index: number
  variant?: 'featured' | 'compact'
}


/** Ilustrações que são cenas com capítulos clicáveis (precisam receber clique dentro do card). */
const SCENES = new Set<IllustrationId>(['oithaisa', 'qualityia', 'growthflix'])

export function StackList({ stack, className = '' }: { stack: string[]; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-1.5 font-mono text-[11px] ${className}`}>
      {stack.map((item) => (
        <li key={item} className="rounded border border-line bg-bg/50 px-1.5 py-0.5 text-muted">
          <Txt>{item}</Txt>
        </li>
      ))}
    </ul>
  )
}

export function Stats({
  project,
  stats: given,
  limit,
  size = 'md',
  className = '',
}: {
  project?: Project
  stats?: Stat[]
  limit?: number
  size?: 'md' | 'lg'
  className?: string
}) {
  const { l } = useLocale()
  const stats = (given ?? project?.stats ?? []).slice(0, limit)
  if (!stats.length) return null
  return (
    <dl className={`grid gap-3 ${className || (size === 'lg' ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-3')}`}>
      {stats.map((stat) => (
        <div key={stat.label.en} className="flex flex-col-reverse justify-end gap-0.5 border-l-2 border-accent/60 pl-3">
          <dt className="text-xs leading-snug text-muted">{l(stat.label)}</dt>
          <dd className={`font-mono font-semibold text-fg ${size === 'lg' ? 'text-4xl sm:text-5xl' : 'text-2xl sm:text-3xl'}`}>
            <CountUp value={stat.value} prefix={stat.prefix} suffix={stat.suffix} className="text-glow" />
          </dd>
        </div>
      ))}
    </dl>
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
  const spotlight = useSpotlight<HTMLElement>()
  const name = l(project.name)
  const titleId = `project-${project.slug}`
  const href = caseHref(project.slug)
  const featured = variant === 'featured'
  const number = String(index + 1).padStart(2, '0')
  const interactiveMedia =
    project.media?.kind === 'youtube' || project.media?.kind === 'gallery' || (!project.media && !!project.illustration && SCENES.has(project.illustration))

  const meta = (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-xs text-muted">
      <span className="text-accent">{number}</span>
      <span>~/projects/{project.slug}</span>
      {project.status && <StatusBadge status={project.status} />}
    </div>
  )

  const title = (
    <header className="flex flex-col gap-1.5">
      <h3 id={titleId} className={`font-semibold tracking-tight text-fg ${featured ? 'text-3xl sm:text-5xl' : 'text-2xl'}`}>
        <Link to={href} className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-accent">
          {name}
        </Link>
        {project.aka && <span className="ml-2 align-middle text-sm font-normal text-muted">({l(project.aka)})</span>}
      </h3>
      <p className="font-mono text-sm text-muted">
        {l(project.org)} · <Txt>{l(project.category)}</Txt>
      </p>
    </header>
  )

  const footer = (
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
  )

  if (featured) {
    return (
      <article
        aria-labelledby={titleId}
        onPointerMove={spotlight}
        className="spotlight group relative grid overflow-hidden rounded-2xl border border-line bg-surface transition-colors duration-300 hover:border-accent/50 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]"
      >
        <div className="flex flex-col gap-6 p-6 sm:p-8">
          {meta}
          {title}
          <p className="text-lg leading-relaxed text-fg/90">
            <Txt>{l(project.summary)}</Txt>
          </p>
          <Stats project={project} />
          {footer}
        </div>
        <div className="relative flex flex-col justify-center gap-6 border-t border-line bg-bg/50 p-6 sm:p-8 lg:border-t-0 lg:border-l">
          <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0 opacity-50" />
          {project.illustration ? (
            <div className="relative z-10">
              <ProjectVisual project={project} prefer="illustration" />
            </div>
          ) : (
            project.diagram && (
              <div className="pointer-events-none relative hidden sm:block">
                <ArchDiagram diagram={project.diagram} />
              </div>
            )
          )}
          {project.highlights && (
            <ul className="relative flex flex-wrap gap-2">
              {project.highlights.map((h) => (
                <li key={h.pt} className="rounded-md border border-line bg-surface px-2.5 py-1 font-mono text-xs text-fg">
                  {l(h)}
                </li>
              ))}
            </ul>
          )}
        </div>
      </article>
    )
  }

  return (
    <article
      aria-labelledby={titleId}
      onPointerMove={spotlight}
      className="spotlight group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-accent/50 motion-reduce:hover:translate-y-0"
    >
      <div className={`relative p-3 pb-0 ${interactiveMedia ? 'z-10' : 'pointer-events-none'}`}>
        <ProjectVisual project={project} />
      </div>
      <div className="flex h-full flex-col gap-4 p-6 pt-5">
        {meta}
        {title}
        <Stats project={project} limit={3} />
        {footer}
      </div>
    </article>
  )
}
