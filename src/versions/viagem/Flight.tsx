import { startTransition, useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { useLocation } from 'react-router-dom'
import { Motion } from '@/components/motion/Motion'
import { projects, sideOf } from '@/content/projects'
import { SceneClock } from '@/components/scenes/clock'
import { useInView } from '@/hooks/useInView'
import { useLocale } from '@/i18n/useLocale'
import { preload } from '@/routes'
import { ProjectVisual } from '@/components/projects/ProjectVisual'
import { loop } from '../gl'
import { About } from '../espaco/ProjectBody'
import { Typed } from '../espaco/Typed'
import { Win } from '../espaco/Win'
import { CROSS, LEAVE, type Swap } from './swap'

/** Segundos que uma galeria sem cena fica na tela. */
const STILL = 14

/**
 * Os projetos numa tela só: a lista em cima, e embaixo o vídeo de um lado e o resumo do outro. Os lados
 * alternam a cada projeto: os caracteres da janela atravessam a tela e montam a próxima.
 */
export function Flight({ swap, reduced, onArrive }: { swap: RefObject<Swap>; reduced: boolean; onArrive: () => void }) {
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
  // `active` é o escolhido na lista; `shown`, o que está na página: ele só troca com a janela apagada.
  const [shown, setShown] = useState(active)
  const p = projects[reduced ? active : shown]!

  useEffect(() => {
    if (reduced || active === shown) return
    const s = swap.current
    if (s.at >= 1 || s.landed) swap.current = { at: 0, from: s.box, box: s.box }
    let asked = false
    return loop((_, delta) => {
      const now = swap.current
      now.at = Math.min(LEAVE, now.at + delta / CROSS)
      if (now.at < LEAVE || asked) return
      asked = true
      startTransition(() => setShown(active))
    })
  }, [active, shown, reduced, swap])
  useLayoutEffect(() => {
    if (reduced || active !== shown || swap.current.at >= 1) return
    swap.current.landed = true
    const stop = loop((_, delta) => {
      swap.current.at = Math.min(1, swap.current.at + Math.min(delta, 0.034) / CROSS)
      if (swap.current.at >= 1) stop()
    })
    return stop
  }, [active, shown, reduced, swap])

  // A primeira cena espera a janela se montar: até lá o aparelho está ocupado abrindo a página.
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), 1300)
    return () => window.clearTimeout(id)
  }, [])

  // Quando a cena termina, o próximo projeto entra sozinho, até a pessoa escolher um.
  const [auto, setAuto] = useState(!reduced && asked < 0)
  const pick = (i: number) => {
    setAuto(false)
    setActive(i)
  }
  const played = useCallback(
    (part: number) => {
      const el = cabin.current
      if (!el || !auto) return
      el.style.setProperty('--played', String(Math.min(1, part)))
      // Quem está para abrir o case não perde o botão de baixo do dedo.
      if (part >= 1 && !el.querySelector('.es-open:is(:hover, :focus-visible)')) setActive((shown + 1) % projects.length)
    },
    [auto, shown],
  )
  // Projeto sem cena (galeria de fotos): conta o tempo aqui.
  const inView = useInView(cabin, { amount: 0.5 })
  const still = !p.illustration
  useEffect(() => {
    if (!auto || !still || !inView) return
    let time = 0
    return loop((_, delta) => played((time += delta) / STILL))
  }, [auto, still, inView, played])

  useEffect(() => {
    onArrive()
    // Abrir um case não pode passar por tela vazia: as páginas de dentro já ficam prontas.
    void preload('/projects').catch(() => {})
  }, [onArrive])

  // Mais alta que a tela (celular), a cabine rola até o fim antes de parar: nada fica cortado.
  useEffect(() => {
    const el = cabin.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const seen = new ResizeObserver(() => el.style.setProperty('--tall', `${el.offsetHeight}px`))
    seen.observe(el)
    return () => seen.disconnect()
  }, [])

  return (
    <Motion>
      <div className="es-flight">
        <div ref={cabin} className="es-cabin">
          <div className="es-chart">
            <h2>
              <Typed text={l({ pt: 'Projetos', en: 'Projects' })} />
            </h2>
            <ol>
              {projects.map((item, i) => (
                <li key={item.slug}>
                  <button type="button" aria-current={active === i} data-auto={(auto && active === i) || undefined} onClick={() => pick(i)}>
                    {l(item.short ?? item.name)}
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <div className="es-space" data-land>
            <article key={p.slug} id={`case-${p.slug}`} className="es-stage" data-side={sideOf(p)}>
              <div className="es-visual">
                <Win path={`~/projects/${p.slug}`}>
                  <SceneClock value={played}>
                    <ProjectVisual project={p} prefer="illustration" active={ready} />
                  </SceneClock>
                </Win>
              </div>
              <About project={p} />
            </article>
          </div>
        </div>
      </div>
    </Motion>
  )
}
