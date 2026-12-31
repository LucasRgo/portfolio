import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, Outlet, useHref, useLocation } from 'react-router-dom'
import { Motion } from '@/components/motion/Motion'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useLocale } from '@/i18n/useLocale'
import { whenIdle } from '@/onDemand'
import { preload } from '@/routes'
import { clamp, lerp, smooth } from '../gl'
import { SPACE_HOME, Shell } from '../Shell'
import { Face } from './Face'
import { Sky } from './Sky'
import { END, FLIGHT, GALAXY, WINDOW } from './forms'
import { handed } from './handoff'
import { goalOver, placeOver } from './helpers'
import { placesFor, type View } from './places'
import { useSettle, type Pull } from './useSettle'

/** Segundos, no mínimo, para os caracteres montarem a janela de um projeto. */
const BUILD = 0.85
/** E para girarem do lado anterior até o novo. */
const PASS = 1.7

/** Só encaixa a abertura de um projeto que já está quase no lugar; no meio da leitura a página não se mexe. */
function casePulls(): Pull[] {
  const near = window.innerHeight * 0.15
  return [...document.querySelectorAll('.ca-case')].slice(1).flatMap((el): Pull[] => {
    const top = el.getBoundingClientRect().top + window.scrollY
    return [[top - near, top, top, null], [top, top + near, null, top]]
  })
}

/**
 * Páginas de dentro (projetos, currículo, erro). Nos projetos, a rolagem conduz os caracteres: eles montam a
 * janela do vídeo, viram estrada durante a leitura e atravessam a tela para montar a do próximo, do outro lado.
 */
export function Deep() {
  const { l } = useLocale()
  const { pathname, hash, key } = useLocation()
  const reduced = usePrefersReducedMotion()
  const inside = pathname.startsWith('/projects')
  /** A página de todos os projetos, com o `/pt` quando há. Na de um projeto só, o endereço não muda com a leitura. */
  const root = useHref('/projects')
  const whole = /^\/projects\/?$/.test(pathname)
  /** side: lado de onde a janela vem, enquanto atravessa; at: projeto da vez; form: quanto a janela dele está montada; built: janelas que já apareceram; shown: opacidade de cada uma. */
  const state = useRef({ at: -1, form: 0, side: null as number | null, built: new Set<string>(), shown: new Map<string, number>(), url: '', path: '' })
  /** Projeto na tela, para o robô voltar ao resumo dele na viagem. */
  const [here, setHere] = useState('')

  useLayoutEffect(() => {
    if (!inside) window.scrollTo({ top: 0, behavior: 'instant' })
    // Cada chegada monta a janela de novo; vindo da viagem, ela já vem montada.
    const slug = hash.slice(1)
    const come = !!handed(slug)
    const was = state.current
    const same = was.path === pathname && !come
    // As outras janelas já lidas continuam abertas; só a escolhida se monta de novo.
    const built = new Set(same ? was.built : come ? [slug] : [])
    const shown = new Map(same ? was.shown : [])
    if (same) {
      built.delete(slug)
      shown.set(slug, 0)
    }
    state.current = { at: same ? was.at : -1, form: come ? 1 : 0, side: null, built, shown, url: root + hash, path: pathname }
  }, [pathname, hash, key, inside, root])

  // Voltar para a viagem também é na hora.
  useEffect(() => whenIdle(() => void preload('/#x').catch(() => {}), 4000), [])

  const pose = useCallback(
    (view: View) => {
      const { width, height, delta } = view
      const place = placesFor(width, height)
      for (let i = 0; i < 3; i++) place[GALAXY * 3 + i] = place[END * 3 + i]!
      const y = window.scrollY
      const step = (q: number) => (reduced ? Math.round(q) : q)
      const travel = y / (height * 1.6)
      const cases = document.querySelectorAll<HTMLElement>('.ca-case')

      if (!cases.length) {
        const below = document.documentElement.scrollHeight - height - y
        const leave = clamp(y / (height * 0.7))
        const arrive = leave < 1 ? 0 : 1 - clamp(below / (height * 0.7))
        const common = { place, travel, light: lerp(1, 0.6, Math.min(leave, 1 - arrive)) }
        if (arrive) return { ...common, from: FLIGHT, to: END, blend: step(arrive) }
        return { ...common, from: GALAXY, to: FLIGHT, blend: step(leave) }
      }

      const s = state.current
      let want = 0
      cases.forEach((el, i) => {
        if (el.getBoundingClientRect().top <= height * (i <= s.at ? 0.94 : 0.82)) want = i
      })
      // A moldura antiga se solta por inteiro antes de a próxima começar.
      if (s.at !== want && (s.at < 0 || reduced || s.form <= 0)) {
        const last = cases[s.at]?.querySelector('.ca-show')?.firstElementChild?.getBoundingClientRect()
        const next = cases[want]!
        s.form = 0
        // Já aberta, a janela não sai do lugar: a moldura só se forma em volta dela.
        s.side = !last || s.built.has(next.id) ? null : ((last.left + last.width / 2) / width) * 2 - 1
        if (s.at < 0 && 'photo' in next.querySelector<HTMLElement>('.ca-show')!.dataset) s.built.add(next.id)
        s.at = want
      }
      const at = Math.min(s.at, cases.length - 1)
      const top = cases[at]!.getBoundingClientRect().top
      const show = cases[at]!.querySelector<HTMLElement>('.ca-show')!
      const slug = cases[at]!.id
      // Anda pelo tempo, não pela rolagem: começou, vai até o fim, onde quer que a pessoa pare.
      const goal = want === at && (top > -height * 0.3 || !s.built.has(slug)) ? 1 : 0
      s.form = reduced ? goal : clamp(s.form + (goal ? delta / (s.side === null ? BUILD : PASS) : -delta * 2.4))
      // Já lida, a janela fica: só os caracteres se soltam dela.
      if (s.form > 0.995 || top < -height * 0.3) s.built.add(slug)
      cases.forEach((el, i) => {
        const card = el.querySelector<HTMLElement>('.ca-show')!
        const seen = reduced || s.built.has(el.id) ? 1 : i === at ? smooth(0.84, 1, s.form) : 0
        // Nenhuma janela aparece ou some de um quadro para o outro.
        const was = s.shown.get(el.id) ?? seen
        const now = reduced ? seen : was + clamp(seen - was, -delta * 5, delta * 5)
        s.shown.set(el.id, now)
        card.style.opacity = String(now)
      })

      // O endereço acompanha a leitura, para copiar e para o voltar do navegador.
      // Vale o que ocupa a tela: num projeto curto, o seguinte já aponta embaixo.
      let read = 0
      cases.forEach((el, i) => {
        if (el.getBoundingClientRect().top <= height * 0.4) read = i
      })
      // A janela vazia do fim não tem resumo na viagem: o robô volta ao último projeto.
      setHere(cases[Math.min(read, cases.length - 2)]!.id)
      const url = !read && cases[0]!.getBoundingClientRect().top > height * 0.1 ? root : `${root}#${cases[read]!.id}`
      if (whole && url !== s.url) {
        s.url = url
        window.history.replaceState(window.history.state, '', url)
      }

      const box = show.firstElementChild!.getBoundingClientRect()
      placeOver(place, WINDOW, box, view)
      // Trocou de projeto: a janela se monta do lado do anterior e atravessa até o novo.
      const passing = s.side !== null && !reduced
      if (passing) place[WINDOW * 3] = s.side!
      const land = passing ? goalOver(box, view) : undefined
      if (s.form >= 1) s.side = null
      return { goal: land, place, travel, pane: box.width / box.height, sway: 1 - s.form, light: lerp(0.6, 1, s.form), from: FLIGHT, to: WINDOW, blend: step(s.form) }
    },
    [reduced, root, whole],
  )

  useSettle(casePulls, reduced)

  return (
    <Shell id="deep" space>
      <Sky pose={pose} />
      <Link to={`${SPACE_HOME}${inside ? (here ? `#${here}` : hash) : ''}`} className="es-pilot es-back" aria-label={l({ pt: 'Voltar à viagem', en: 'Back to the journey' })}>
        <Face />
        <span className="es-pilot-tag">{l({ pt: 'voltar', en: 'back' })}</span>
      </Link>
      <Motion>
        <Outlet />
      </Motion>
    </Shell>
  )
}
