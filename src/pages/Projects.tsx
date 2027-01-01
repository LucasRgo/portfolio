import { startTransition, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArchDiagram } from '@/components/projects/ArchDiagram'
import { StackList, Stats } from '@/components/projects/ProjectCard'
import { ProjectVisual } from '@/components/projects/ProjectVisual'
import { StatusBadge } from '@/components/projects/StatusBadge'
import { FileDown, Linkedin, Lock } from '@/components/ui/icons'
import { contact } from '@/content/contact'
import { projects, sideOf } from '@/content/projects'
import { caseHref, projectHref, type SLUGS } from '@/content/slugs'
import { channel } from '@/content/story'
import type { Project } from '@/content/types'
import { testimonials } from '@/content/testimonials'
import { useFx } from '@/fx/useFx'
import { useInView } from '@/hooks/useInView'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useLocale } from '@/i18n/useLocale'
import { whenIdle } from '@/onDemand'
import { usePageTitle } from '@/seo/usePageTitle'
import { Avatar } from '@/versions/espaco/Avatar'
import { moor } from '@/versions/espaco/coast'
import { glideFrom, handed } from '@/versions/espaco/handoff'
import { Say } from '@/versions/espaco/Say'
import { Typed } from '@/versions/espaco/Typed'
import { Win } from '@/versions/espaco/Win'

/** Um projeto completo: o vídeo de um lado, o nome e o resumo do outro, e embaixo papel, números, arquitetura e decisões. */
function Case({ project, whole, ready, land, alone }: { project: Project; whole: boolean; ready: boolean; land: boolean; alone: boolean }) {
  // Na página só dele, o nome do projeto é o título principal.
  const Title = alone ? 'h1' : 'h2'
  const { l, t } = useLocale()
  const fx = useFx()
  const reduced = usePrefersReducedMotion()
  const title = useRef<HTMLHeadingElement>(null)
  const show = useRef<HTMLDivElement>(null)
  const inView = useInView(show, { amount: 0.4 })
  // Vindo da viagem, o nome já está escrito e desliza até o lugar, com a janela.
  const [arrived] = useState(() => (land ? handed(project.slug) : null))
  const since = arrived ? -9999 : undefined

  useLayoutEffect(() => {
    if (!arrived || reduced) return
    glideFrom(title.current, arrived.title)
    glideFrom(show.current?.querySelector<HTMLElement>('.es-win') ?? null, arrived.show)
  }, [arrived, reduced])

  useEffect(() => {
    if (inView || land) fx.visitCase(project.slug, projects.length)
    // visitCase é estável; conta quando o vídeo do projeto aparece.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, land, project.slug])

  // Sozinho na página, o nome é o h1 e o nível seguinte é h2.
  const Sub = alone ? 'h2' : 'h3'
  const name = l(project.name)
  const review = testimonials.find((x) => x.slug === project.slug)
  const role = (
<Win path={`~/projects/${project.slug}/${l({ pt: 'papel', en: 'role' })}`}>
          <div className="ca-main">
            <div>
              <Sub className="ca-h">
                <Typed text={t.project.role} />
              </Sub>
              <p className="ca-role">
                <Typed text={l(project.role)} after={150} />
              </p>
            </div>
            <StackList stack={project.stack} />
            <button type="button" className="ca-run" onClick={() => fx.openTerminal(`cat ${project.slug}.md`)}>
              $ cat {project.slug}.md
            </button>
          </div>
        </Win>
  )
  const stats = project.stats && (
          <section aria-label={t.project.facts}>
            <Stats project={project} size="lg" />
          </section>
        )
  const decisions = Boolean(project.facts?.length || project.highlights?.length) && (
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
        )
  const rated = review && (
          <section aria-label={l({ pt: 'Avaliação do cliente', en: 'Client review' })}>
            <Win path={l({ pt: 'avaliação do cliente', en: 'client review' })}>
              <div className="ca-review">
                <Avatar of={review} />
                <div>
                  <Sub className="ca-h">
                    <Typed text={review.author} />
                  </Sub>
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
        )

  return (
    <article id={project.slug} aria-labelledby={`${project.slug}-title`} className="ca ca-case">
      <header className="ca-top" data-side={sideOf(project)}>
        <div className="ca-open">
          <p className="ca-path">
            <Link to="/projects">~/projects</Link>/<Link to={projectHref(project.slug)}>
              <b>
                <Typed text={project.slug} since={since} />
              </b>
            </Link>
          </p>
          <Title id={`${project.slug}-title`} className="ca-title" ref={title}>
            <Typed text={name} after={150} since={since} />
            {project.aka && <small>({l(project.aka)})</small>}
          </Title>
          <p className="ca-kind">
            <Typed text={`${l(project.org)}, ${l(project.category)}`} after={250} since={since} />
          </p>
          <p className="ca-lead">
            <Typed text={l(project.summary)} after={350} since={since} />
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
        </div>
        <div ref={show} className="ca-show" data-photo={land && !project.illustration ? '' : undefined}>
          <Win path={`~/projects/${project.slug}`} typing={!arrived}>
            {whole ? <ProjectVisual project={project} prefer="illustration" thumbs active={inView && (ready || !!arrived)} /> : <div className="ca-wait" />}
          </Win>
        </div>
      </header>

      {whole ? (
        <div className="ca-body">
          {/* A cena explica; aqui o sistema de verdade, com o papel e as decisões ao lado do vídeo. */}
          {project.media && project.illustration ? (
            <section className="ca-real" data-side={sideOf(project) === 'left' ? 'right' : 'left'} aria-labelledby={`${project.slug}-real`}>
              <div className="ca-stack">
                <div>
                  <Sub className="ca-h" id={`${project.slug}-real`}>
                    <Typed text={l({ pt: 'O sistema de verdade', en: 'The real system' })} />
                  </Sub>
                  <p>
                    <Typed text={'alt' in project.media ? l(project.media.alt) : name} after={150} />
                  </p>
                </div>
                {role}
                {decisions}
                {rated}
              </div>
              <Win path={`~/projects/${project.slug}/${l({ pt: 'video', en: 'video' })}`}>
                <ProjectVisual project={project} prefer="media" />
              </Win>
            </section>
          ) : project.diagram ? (
            <>
              <div className="ca-pair">
                {role}
                {stats}
              </div>
<section aria-label={t.project.diagramLabel}>
              <Win path={t.project.diagramLabel.toLowerCase()}>
                <div className="ca-chart">
                  <ArchDiagram diagram={project.diagram} interactive className="mx-auto max-w-6xl" />
                  <details>
                    <summary>{t.project.diagramText}</summary>
                    <p>{l(project.diagram.summary)}</p>
                  </details>
                </div>
              </Win>
          </section>
              {decisions}
              {rated}
            </>
          ) : (
            <div className="ca-pair">
              <div className="ca-stack">
                {role}
                {stats}
              </div>
              <div className="ca-stack">
                {decisions}
                {rated}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="ca-hold" />
      )}
    </article>
  )
}

/** Lugar do fim da página no endereço. */
const YOURS = 'seu-projeto'

/** Depois do último projeto, a moldura atravessa mais uma vez e monta uma janela vazia: a do projeto de quem lê. */
function Yours({ side }: { side: 'left' | 'right' }) {
  const { l, locale } = useLocale()
  return (
    <article id={YOURS} aria-labelledby={`${YOURS}-title`} className="ca ca-case ca-yours">
      <div className="ca-top" data-side={side}>
        <div className="ca-open">
          <p className="ca-path">
            <Link to="/projects">~/projects</Link>/<b>
              <Typed text={l({ pt: 'seu-time', en: 'your-team' })} />
            </b>
          </p>
          <h2 id={`${YOURS}-title`} className="ca-title">
            <Typed text={l({ pt: 'O próximo pode ser com o seu time.', en: 'The next one could be with your team.' })} after={150} />
          </h2>
          <p className="ca-lead">
            <Typed text={l({ pt: 'Esta janela está vazia de propósito. Conte o que o seu time está construindo e a gente começa por aí.', en: 'This window is empty on purpose. Tell me what your team is building and we start from there.' })} after={350} />
          </p>
          <ul className="ca-also">
            <li>
              <a href={`/resume/lucas-r-goveia-${locale}.pdf`} target="_blank" rel="noopener noreferrer">
                <FileDown size={18} /> {l({ pt: 'Currículo', en: 'Resume' })}
              </a>
            </li>
            <li>
              <a href={contact.linkedin.href} target="_blank" rel="noopener noreferrer">
                <Linkedin size={18} /> LinkedIn
              </a>
            </li>
            <li>
              <a href={l(channel.together)} target="_blank" rel="noopener noreferrer">
                {l({ pt: 'Projeto ou parceria? Me conte o seu caso', en: 'Project or partnership? Share your story' })}
              </a>
            </li>
          </ul>
        </div>
        <div className="ca-show">
          <Win path={l({ pt: '~/projects/seu-time', en: '~/projects/your-team' })} className="es-talk">
            <Say label={l({ pt: 'O que o seu time está construindo', en: 'What your team is building' })} hint={l({ pt: 'meu time está construindo...', en: 'my team is building...' })} />
          </Win>
        </div>
      </div>
    </article>
  )
}

/** Onde um elemento está no documento, sem depender da rolagem. */
const topOf = (el: Element) => el.getBoundingClientRect().top + window.scrollY

/** A página dos projetos: todos completos, um embaixo do outro. `/projects#paraplace` abre já no projeto; `/projects/paraplace` (`only`) traz só ele. */
export function Projects({ only }: { only?: (typeof SLUGS)[number] }) {
  usePageTitle(only ?? 'projects')
  const shown = only ? projects.filter((p) => p.slug === only) : projects
  const { l } = useLocale()
  const heading = l({ pt: 'Projetos', en: 'Projects' })
  const { hash, key } = useLocation()
  const aim = hash === `#${YOURS}` ? shown.length : shown.findIndex((p) => `#${p.slug}` === hash)
  const list = useRef<HTMLDivElement>(null)

  // Primeiro só o projeto pedido, para a página abrir na hora; os outros se completam em seguida.
  const [first] = useState(Math.max(0, aim))
  const [all, setAll] = useState(false)
  const [ready, setReady] = useState(false)
  useEffect(() => whenIdle(() => startTransition(() => setAll(true)), 1500), [])
  useEffect(() => {
    // A primeira cena espera a janela se montar.
    const id = window.setTimeout(() => setReady(true), 1300)
    return () => window.clearTimeout(id)
  }, [])

  useLayoutEffect(() => {
    const el = aim < 0 ? null : list.current?.children[aim]
    const goal = () => (el ? topOf(el) : 0)
    window.scrollTo({ top: goal(), behavior: 'instant' })
    return moor(goal)
  }, [aim, key])
  useSteady(list, all)

  return (
    <div className="ca-all">
      <div className="ca-intro">
        {only ? (
          <p className="ca-all-name">{heading}</p>
        ) : (
          <h1>
            <Typed text={heading} />
          </h1>
        )}
        <nav aria-label={heading} className="ca-index">
          {projects.map((p) => (
            <Link key={p.slug} to={only ? projectHref(p.slug) : caseHref(p.slug)} data-jump="" aria-current={p.slug === only ? 'page' : undefined}>
              {l(p.short ?? p.name)}
            </Link>
          ))}
        </nav>
      </div>
      <div ref={list} className="ca-list">
        {shown.map((p, i) => (
          <Case key={p.slug} project={p} whole={all || i === first} ready={ready} land={!!only || i === aim} alone={!!only} />
        ))}
        <Yours side={sideOf(shown.at(-1)!) === 'left' ? 'right' : 'left'} />
      </div>
    </div>
  )
}

/** O navegador segura sozinho a leitura quando algo acima cresce; os dois juntos compensariam em dobro. */
const anchors = typeof CSS !== 'undefined' && !!CSS.supports?.('overflow-anchor', 'auto')

/** No Safari, que não segura: quando os projetos de cima se completam, o que está sendo lido não sai do lugar. */
function useSteady(list: RefObject<HTMLElement | null>, all: boolean) {
  const seat = useRef<{ at: number; top: number } | null>(null)
  useEffect(() => {
    if (all || anchors) return
    // Guarda sempre o projeto que está na tela e onde ele está nela.
    let frame = requestAnimationFrame(function look() {
      const items = [...(list.current?.children ?? [])]
      const at = Math.max(0, items.filter((el) => el.getBoundingClientRect().top <= window.innerHeight / 2).length - 1)
      if (items[at]) seat.current = { at, top: items[at].getBoundingClientRect().top }
      frame = requestAnimationFrame(look)
    })
    return () => cancelAnimationFrame(frame)
  }, [all, list])
  useLayoutEffect(() => {
    const el = seat.current && list.current?.children[seat.current.at]
    if (all && el) window.scrollTo({ top: topOf(el) - seat.current!.top, behavior: 'instant' })
  }, [all, list])
}
