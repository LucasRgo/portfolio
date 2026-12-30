import { useContext, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Illustration } from '@/components/illustrations/Illustration'
import { HomeContext } from '@/components/layout/home'
import { ArchDiagram } from '@/components/projects/ArchDiagram'
import { StackList, Stats } from '@/components/projects/ProjectCard'
import { ProjectVisual } from '@/components/projects/ProjectVisual'
import { StatusBadge } from '@/components/projects/StatusBadge'
import { Lock } from '@/components/ui/icons'
import { getProject, projects } from '@/content/projects'
import { testimonials } from '@/content/testimonials'
import { useFx } from '@/fx/useFx'
import { useLocale } from '@/i18n/useLocale'
import { Avatar } from '@/versions/espaco/Avatar'
import { Typed } from '@/versions/espaco/Typed'
import { Win } from '@/versions/espaco/Win'
import { NotFound } from './NotFound'

export function CaseStudy() {
  const { slug } = useParams()
  const project = getProject(slug)
  const { l, t } = useLocale()
  const fx = useFx()
  const home = useContext(HomeContext)

  useEffect(() => {
    if (project) fx.visitCase(project.slug)
    // visitCase é estável; roda uma vez por case aberto.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [project?.slug])

  useEffect(() => {
    if (!project) return
    const previous = document.title
    document.title = `${l(project.name)} · Lucas R. Goveia`
    return () => {
      document.title = previous
    }
  }, [l, project])

  if (!project) return <NotFound />

  const index = projects.indexOf(project)
  const prev = projects[(index - 1 + projects.length) % projects.length]!
  const next = projects[(index + 1) % projects.length]!
  const name = l(project.name)
  const review = testimonials.find((x) => x.slug === project.slug)
  const hasRealMedia = !!project.media
  const showIllustrationAside = hasRealMedia && !!project.illustration

  return (
    <article aria-labelledby="case-title" className="ca">
      <header className="ca-open">
        <nav aria-label="breadcrumb" className="ca-path">
          <Link to={`${home}#${project.slug}`}>~/projects</Link>/<b>
            <Typed text={project.slug} />
          </b>
        </nav>
        <h1 id="case-title">
          <Typed text={name} after={150} />
          {project.aka && <small>({l(project.aka)})</small>}
        </h1>
        <p className="ca-kind">
          <Typed text={`${l(project.org)}, ${l(project.category)}`} after={250} />
        </p>
        <p className="ca-lead">
          <Typed text={l(project.summary)} after={350} />
        </p>
        {(project.status || project.confidential) && (
          <div className="ca-tags">
            {project.status && <StatusBadge status={project.status} />}
            {project.confidential && (
              <span className="inline-flex items-center gap-1.5" title={t.project.confidentialHint}>
                <Lock size={14} />
                {t.project.confidential}
              </span>
            )}
          </div>
        )}
      </header>

      <div className="ca-body">
        <Win path={`~/projects/${project.slug}`}>
          <div className="ca-main">
            <ProjectVisual project={project} prefer={hasRealMedia ? 'media' : 'illustration'} thumbs />
            <div className="ca-side">
              <div>
                <h2>
                  <Typed text={t.project.role} />
                </h2>
                <p className="ca-role">
                  <Typed text={l(project.role)} after={150} />
                </p>
              </div>
              <StackList stack={project.stack} />
              <button type="button" className="ca-run" onClick={() => fx.openTerminal(`cat ${project.slug}.md`)}>
                $ cat {project.slug}.md
              </button>
            </div>
          </div>
        </Win>

        {project.stats && (
          <section aria-label={t.project.facts}>
            <Stats project={project} size="lg" />
          </section>
        )}

        {(project.diagram || showIllustrationAside) && (
          <section aria-label={t.project.diagramLabel} className={`ca-figures ${project.diagram && showIllustrationAside ? 'ca-two' : ''}`}>
            {project.diagram && (
              <Win path={t.project.diagramLabel.toLowerCase()}>
                <div className="ca-chart">
                  <ArchDiagram diagram={project.diagram} interactive className="mx-auto max-w-4xl" />
                  <details>
                    <summary>{t.project.diagramText}</summary>
                    <p>{l(project.diagram.summary)}</p>
                  </details>
                </div>
              </Win>
            )}
            {showIllustrationAside && project.illustration && <Illustration id={project.illustration} />}
          </section>
        )}

        {Boolean(project.facts?.length || project.highlights?.length) && (
          <section aria-label={t.project.decisions}>
            <Win path={t.project.decisions.toLowerCase()}>
              {project.facts && (
                <dl className="ca-facts">
                  {project.facts.map((fact) => (
                    <div key={fact.label.pt}>
                      <dt>
                        <Typed text={l(fact.label)} />
                      </dt>
                      <dd>
                        <Typed text={l(fact.value)} after={120} />
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              {project.highlights && (
                <ul className="ca-high">
                  {project.highlights.map((h) => (
                    <li key={h.pt}>
                      <Typed text={l(h)} />
                    </li>
                  ))}
                </ul>
              )}
            </Win>
          </section>
        )}

        {review && (
          <section aria-label={l({ pt: 'Avaliação do cliente', en: 'Client review' })}>
            <Win path={l({ pt: 'avaliação do cliente', en: 'client review' })}>
              <div className="ca-review">
                <Avatar of={review} />
                <div>
                  <h2>
                    <Typed text={review.author} />
                  </h2>
                  <p className="ca-stars" role="img" aria-label={`${review.rating}/5`}>
                    {'★'.repeat(review.rating)}
                  </p>
                  {review.quote && <blockquote><Typed text={`“${l(review.quote)}”`} /></blockquote>}
                </div>
                <button
                  type="button"
                  className="ca-run"
                  onClick={() => fx.openMedia([{ kind: 'image', src: review.image.src, alt: { pt: `Avaliação de ${review.author}`, en: `Review by ${review.author}` } }])}
                >
                  {l({ pt: 'ver original', en: 'see original' })}
                </button>
              </div>
            </Win>
          </section>
        )}
      </div>

      <nav aria-label={t.project.back} className="ca-next">
        <Link to={`/projects/${next.slug}`}>
          <span>{t.project.next}</span>
          <strong>{l(next.name)}</strong>
        </Link>
        <Link to={`/projects/${prev.slug}`}>
          <span>{t.project.prev}</span>
          <strong>{l(prev.name)}</strong>
        </Link>
        <Link to={`${home}#${project.slug}`}>
          <strong>cd ~/projects</strong>
        </Link>
      </nav>
    </article>
  )
}
