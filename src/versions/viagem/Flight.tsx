import { useEffect, useRef, useState, type RefObject } from 'react'
import { useLocation } from 'react-router-dom'
import { projects } from '@/content/projects'
import { useLocale } from '@/i18n/useLocale'
import { loop, smooth } from '../gl'
import { ProjectBody } from '../espaco/ProjectBody'
import { Typed } from '../espaco/Typed'
import { Win } from '../espaco/Win'

/**
 * Os projetos numa tela só: a lista de um lado, a janela do escolhido do outro. A troca não rola a
 * página; a janela nova vem do fundo, e `travel` faz o céu de caracteres andar junto.
 */
export function Flight({ travel, reduced }: { travel: RefObject<number>; reduced: boolean }) {
  const { l } = useLocale()
  const cabin = useRef<HTMLDivElement>(null)

  // `/#audit`, o voltar do navegador e o robô do case chegam com o projeto já escolhido.
  const { hash, key } = useLocation()
  const asked = projects.findIndex((p) => `#${p.slug}` === hash)
  const [active, setActive] = useState(Math.max(0, asked))
  const [visit, setVisit] = useState(key)
  if (visit !== key) {
    setVisit(key)
    if (asked >= 0) setActive(asked)
  }
  const p = projects[active]!

  useEffect(() => {
    if (reduced) return
    const from = travel.current
    let time = 0
    const stop = loop((_, delta) => {
      time += delta
      travel.current = from + smooth(0, 0.8, time)
      if (time >= 0.8) stop()
    })
    return stop
  }, [active, reduced, travel])

  // Mais alta que a tela (celular), a cabine rola até o fim antes de parar: nada fica cortado.
  useEffect(() => {
    const el = cabin.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const seen = new ResizeObserver(() => el.style.setProperty('--tall', `${el.offsetHeight}px`))
    seen.observe(el)
    return () => seen.disconnect()
  }, [])

  return (
    <div className="es-flight">
      <div ref={cabin} className="es-cabin">
        <div className="es-chart">
          <h2>
            <Typed text={l({ pt: 'Projetos', en: 'Projects' })} />
          </h2>
          <ol>
            {projects.map((item, i) => (
              <li key={item.slug}>
                <button type="button" aria-current={active === i} onClick={() => setActive(i)}>
                  {l(item.name)}
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="es-space" data-land>
          <article key={p.slug} id={`case-${p.slug}`}>
            <Win path={`~/projects/${p.slug}`}>
              <ProjectBody
                project={p}
                active
                // O voltar do navegador traz a pessoa de volta a este projeto.
                onOpen={() => window.history.replaceState(window.history.state, '', `#${p.slug}`)}
              />
            </Win>
          </article>
        </div>
      </div>
    </div>
  )
}
