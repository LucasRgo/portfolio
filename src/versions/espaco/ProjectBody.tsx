import { caseHref } from '@/content/slugs'
import { Link } from 'react-router-dom'
import { ProjectVisual } from '@/components/projects/ProjectVisual'
import type { Project } from '@/content/types'
import { useLocale } from '@/i18n/useLocale'
import { hand } from './handoff'
import { Typed } from './Typed'

/** O essencial de um projeto, ao lado do vídeo dele: nome, resumo, dois números e a porta do case. */
export function About({ project: p, active, brief }: { project: Project; active?: boolean; brief?: boolean }) {
  const { l } = useLocale()
  return (
    <div className={brief ? undefined : 'es-about'}>
        <h3>
          <Typed text={l(p.name)} on={active} />
        </h3>
        <p className="es-kind">
          <Typed text={l(p.category)} on={active} after={180} />
        </p>
        <p>
          <Typed text={l(brief ? p.role : p.summary)} on={active} after={360} />
        </p>
        {p.stats && (
          <dl>
            {p.stats.slice(0, 2).map((s) => (
              <div key={s.label.en}>
                <dt>
                  <Typed text={l(s.label)} on={active} after={450} />
                </dt>
                <dd>{`${s.prefix ?? ''}${s.value}${s.suffix ?? ''}`}</dd>
              </div>
            ))}
          </dl>
        )}
        <Link
          className="es-open"
          to={caseHref(p.slug)}
          onClick={(e) => {
            // O voltar do navegador traz a pessoa de volta a este projeto.
            window.history.replaceState(window.history.state, '', `#${p.slug}`)
            const card = e.currentTarget.closest('.es-stage, .es-project')
            hand({ to: p.slug, title: card?.querySelector('h3 > span')?.getBoundingClientRect(), show: card?.querySelector('.es-visual > .es-win, .es-visual')?.getBoundingClientRect() })
          }}
          aria-label={`${l({ pt: 'Abrir o case', en: 'Open the case' })}: ${l(p.name)}`}>
          {l({ pt: 'abrir o case', en: 'open the case' })}
        </Link>
    </div>
  )
}

/** Tudo dentro de uma janela só: a cena e, ao lado, o essencial. */
export function ProjectBody({ project, active }: { project: Project; active?: boolean }) {
  return (
    <div className="es-project">
      <div className="es-visual"><ProjectVisual project={project} prefer="illustration" active={active} /></div>
      <About project={project} active={active} brief />
    </div>
  )
}
