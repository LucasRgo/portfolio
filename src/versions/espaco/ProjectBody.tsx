import { Link } from 'react-router-dom'
import { ProjectVisual } from '@/components/projects/ProjectVisual'
import type { Project } from '@/content/types'
import { useLocale } from '@/i18n/useLocale'
import { Typed } from './Typed'

/** Miolo da janela de um projeto: a cena animada de um lado, o essencial do outro. */
export function ProjectBody({ project: p, active, onOpen }: { project: Project; active?: boolean; onOpen?: () => void }) {
  const { l } = useLocale()
  return (
    <div className="es-project">
      <div className="es-visual"><ProjectVisual project={p} prefer="illustration" active={active} /></div>
      <div>
        <h3>
          <Typed text={l(p.name)} on={active} />
        </h3>
        <p className="es-kind">
          <Typed text={l(p.category)} on={active} after={180} />
        </p>
        <p>
          <Typed text={l(p.role)} on={active} after={360} />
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
        <Link className="es-open" to={`/projects/${p.slug}`} onClick={onOpen} aria-label={`${l({ pt: 'Abrir o case', en: 'Open the case' })}: ${l(p.name)}`}>
          {l({ pt: 'abrir o case', en: 'open the case' })}
        </Link>
      </div>
    </div>
  )
}

export function Numbers({ items }: { items: Array<{ value: { pt: string; en: string }; label: { pt: string; en: string } }> }) {
  const { l } = useLocale()
  return (
    <dl className="es-numbers">
      {items.map((n) => (
        <div key={n.label.en}>
          <dt>
            <Typed text={l(n.label)} after={150} />
          </dt>
          <dd>
            <Typed text={l(n.value)} />
          </dd>
        </div>
      ))}
    </dl>
  )
}
