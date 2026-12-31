import { Fragment, startTransition, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Portrait } from '@/components/brand/Portrait'
import { HOST } from '@/content/host'
import { core, crew } from '@/content/crew'
import opening from '@/content/opening.json'
import { SLUGS } from '@/content/slugs'
import { useInView } from '@/hooks/useInView'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import type { L10n } from '@/i18n/locale'
import { useLocale } from '@/i18n/useLocale'
import { whenIdle } from '@/onDemand'
import { usePageTitle } from '@/seo/usePageTitle'
import { Shell } from '../Shell'
import { Face } from '../espaco/Face'
import { Pilot } from '../espaco/Pilot'
import { Numbers } from '../espaco/Numbers'
import { Typed } from '../espaco/Typed'
import { Sky } from '../espaco/Sky'
import { placesFor, type View } from '../espaco/places'
import { coast } from '../espaco/coast'
import { useSettle, type Pull } from '../espaco/useSettle'
import { Prompt, Win } from '../espaco/Win'
import { Flight, Terminal } from './later'
import { LEAVE, type Swap } from './swap'
import { END, FLIGHT, GALAXY, HOLE, PORTRAIT, SYSTEM, TILT, WINDOW, planets, center } from '../espaco/forms'
import { between, goalOver, nearest, placeOver, seatAt, seatDock, seatLabels, sit, spring } from '../espaco/helpers'
import { clamp, lerp, smooth } from '../gl'
import { numbers } from '../shared'
import { Attack } from './Attack'
import { End } from './End'

// O que está longe da abertura chega depois dela.

declare global {
  interface Window {
    /** Quando o HTML começou a escrever a abertura (scripts/postbuild.mjs). */
    typedSince?: number
  }
}

/** A forma do céu em cada seção da página, na ordem. */
const SCENES = [GALAXY, PORTRAIT, SYSTEM, HOLE, FLIGHT, END] as const
const [ME, AGENTS, GUARD, WORK, FINAL] = [1, 2, 3, 4, 5] as const

/** Um planeta do mapa por seção. O sol é o robô. */
const stops: Array<{ section: number; label: L10n }> = [
  { section: 1, label: { pt: 'quem sou', en: 'who I am' } },
  { section: 2, label: { pt: 'agentes', en: 'agents' } },
  { section: 3, label: { pt: 'guardrails', en: 'guardrails' } },
  { section: 4, label: { pt: 'projetos', en: 'projects' } },
  { section: 5, label: { pt: 'contato', en: 'contact' } },
  { section: 0, label: { pt: 'início', en: 'start' } },
]
/** Telas de rolagem em que a primeira seção fica parada: a galáxia vira o retrato e a frase se completa. */
const LEAD = 0.9
/** As duas metades do slogan. Cada palavra é uma peça, porque elas voam para o topo da janela. */
const HALVES = opening.halves
const SCRIPT = ['whoami'] as const
const SHORTCUTS = ['cat mission.txt', 'agents', 'ls projects', 'help'] as const

const KEPT = 'viagem-y'
let kept: number | null | undefined

/** Recarregar a página devolve a pessoa ao ponto em que estava. Só responde na primeira montagem depois do recarregamento. */
function reloadedAt() {
  if (kept !== undefined) return kept
  const [entry] = performance.getEntriesByType?.('navigation') ?? []
  const saved = sessionStorage.getItem(KEPT)
  sessionStorage.removeItem(KEPT)
  const same = entry && (entry as PerformanceNavigationTiming).type === 'reload' && new URL(entry.name).pathname === window.location.pathname
  kept = same && saved ? Number(saved) : null
  // O modo estrito monta duas vezes seguidas; depois disso a resposta já não vale.
  window.setTimeout(() => (kept = null))
  return kept
}

/** A viagem: a rolagem conduz, e os mesmos caracteres viram cada cenário. */
export default function Viagem() {
  const { l, locale } = useLocale()
  usePageTitle('home')
  const [since] = useState(() => window.typedSince)
  const [firstLocale] = useState(locale)
  const began = locale === firstLocale ? since : undefined
  const [revealed, setRevealed] = useState(false)
  const [shown, setShown] = useState(false)
  const [talking, setTalking] = useState(false)
  const reduced = usePrefersReducedMotion()
  const story = useRef<HTMLDivElement>(null)
  const labels = useRef<Array<HTMLButtonElement | null>>([])
  const chat = useRef<HTMLDivElement>(null)
  const pilot = useRef<HTMLButtonElement>(null)
  const planetsOnMap = useRef<Array<HTMLButtonElement | null>>([])
  const map = useRef({ goal: 0, at: 0 })
  const [open, setOpen] = useState(false)
  const [here, setHere] = useState(0)
  const photo = useRef<HTMLDivElement>(null)
  const travel = useRef(0)
  const swap = useRef<Swap>({ at: 1 })
  const stage = useRef(-1)
  /** Quanto a janela do terminal já abriu e quanto a conversa já caiu: seguem a rolagem com um pouco de inércia. */
  const drift = useRef({ shown: 0, fall: 0, bare: 0, kept: 1, left: 1 })
  const frame = useRef<HTMLDivElement>(null)
  const intro = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const seat = useRef<HTMLParagraphElement>(null)
  const [answer, setAnswer] = useState(false)
  const [agent, setAgent] = useState(0)
  const chosen = crew[agent] ?? core
  const [denied, setDenied] = useState(false)
  const [answered, setAnswered] = useState(false)
  const attacked = useInView(chat, { once: true, amount: 0.6 })
  // Planetas: quem está sob o ponteiro, quem está escolhido e a mola de cada um.
  const touch = useRef({ agent: 0, over: -1, stop: -1, picked: -1, heat: [...planets, center].map(() => 0), speed: [...planets, center].map(() => 0) })

  useEffect(() => {
    if (!attacked) return
    const id = window.setTimeout(() => setAnswered(true), 1400)
    return () => window.clearTimeout(id)
  }, [attacked])

  const choose = (i: number) => {
    setAgent(i)
    touch.current.agent = i
    touch.current.speed[i]! += 16
  }

  useEffect(() => {
    map.current.goal = open ? 1 : 0
    if (!open) return
    const close = () => touch.current.picked < 0 && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    // Quem clica logo depois de rolar ainda tem o resto da rolagem chegando: isso não fecha o mapa.
    const fresh = coast()
    const onWheel = (e: WheelEvent) => fresh(e.deltaY) && close()
    window.addEventListener('keydown', onKey)
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('touchmove', close, { passive: true })
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchmove', close)
    }
  }, [open])

  /** O salto acontece atrás do mapa; ao fechar, os planetas já se desfazem no destino. */
  const navigate = useNavigate()
  const land = (section: number) => {
    // Na viagem fica o resumo; quem pede os projetos pelo mapa quer a página completa deles.
    if (section === WORK) return void navigate('/projects')
    const el = story.current?.children[section]
    // Quem escolhe "quem sou" no mapa já chega com o terminal aberto.
    const app = frame.current
    if (section === ME && !reduced && app && window.innerWidth <= 900) window.scrollTo({ top: app.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.1, behavior: 'instant' })
    else if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + (section === ME && !reduced ? window.innerHeight * (LEAD + 0.7) : 0), behavior: 'instant' })
    stage.current = -1
    touch.current.picked = -1
    touch.current.stop = -1
    setOpen(false)
    pilot.current?.focus({ preventScroll: true })
  }
  /** O planeta explode em luz antes da partida. */
  const depart = (i: number) => {
    const t = touch.current
    if (t.picked >= 0) return
    if (reduced) return land(stops[i]!.section)
    t.picked = i
    t.speed[i]! += 22
    window.setTimeout(() => land(stops[i]!.section), 420)
  }

  // Os projetos vêm quando a abertura terminou; quem chega com destino marcado não espera.
  const { hash, key } = useLocation()
  const [rest, setRest] = useState(Flight.arrived)
  /** Muda quando os projetos chegam e a página ganha o tamanho final: o destino é medido de novo. */
  const [settled, setSettled] = useState(false)
  const arrive = useCallback(() => setSettled(true), [])
  const bound = useRef<number | null>(null)
  const visit = useRef('')
  useEffect(() => {
    if (hash) return setRest(true)
    // Em transição, o React monta os projetos aos poucos e a rolagem passa na frente.
    return whenIdle(() => {
      void Promise.all([Flight.preload(), Terminal.preload()]).finally(() => startTransition(() => setRest(true)))
    })
  }, [hash])

  // Links de fora (case, terminal, voltar do navegador) chegam direto na seção ou no projeto, antes da pintura.
  useLayoutEffect(() => {
    bound.current = reloadedAt() ?? bound.current
    if (bound.current !== null) {
      setRest(true)
      window.scrollTo({ top: bound.current, behavior: 'instant' })
      stage.current = -1
      if (settled) bound.current = null
      return
    }
    const id = hash.slice(1)
    if (!id && visit.current !== key) window.scrollTo({ top: 0, behavior: 'instant' })
    visit.current = key
    const el = document.getElementById(SLUGS.some((slug) => slug === id) ? 'projects' : id)
    if (!id || !el) return
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: 'instant' })
    stage.current = -1
  }, [hash, key, settled])

  useEffect(() => {
    const keep = () => sessionStorage.setItem(KEPT, String(window.scrollY))
    window.addEventListener('pagehide', keep)
    return () => window.removeEventListener('pagehide', keep)
  }, [])

  /** Onde a página desliza sozinha: nos trechos sem texto e na chegada de cada seção (`next` é a distância até ela). */
  const pulls = useCallback((): Pull[] => {
    const sections = [...(story.current?.children ?? [])] as HTMLElement[]
    if (map.current.goal || sections.length <= FINAL) return []
    const { innerHeight: height, innerWidth: width, scrollY: y } = window
    const still = sections[0]!.firstElementChild!.clientHeight || height
    const top = sections.map((el) => el.getBoundingClientRect().top + y)
    const wide = width > 900
    const land = (i: number): Pull => [top[i]! - height * 0.2, top[i]!, top[i]!, null]
    /** A seção anterior já se apagou e a próxima ainda não chegou. */
    const empty = (i: number, from: number, back: number): Pull[] => [
      [top[i]! - height * from, top[i]! - height * 0.45, top[i]!, top[i]! - height * back],
      [top[i]! - height * 0.45, top[i]!, top[i]!, null],
    ]
    const met = still * (LEAD + (wide ? 0.26 : 0.02))
    return [
      [still * 0.53, met, met, still * 0.05],
      ...(wide ? empty(AGENTS, 1.3, 1.5) : [[top[AGENTS]! - height * 0.98, top[AGENTS]!, top[AGENTS]!, null] as Pull]),
      land(GUARD),
      land(WORK),
      ...empty(FINAL, 1.4, 1.62),
    ]
  }, [])
  const calm = useSettle(pulls, reduced)

  const pose = useCallback(
    (view: View) => {
      const { width, height, delta } = view
      const sections = [...(story.current?.children ?? [])] as HTMLElement[]
      // A barra do navegador do celular muda `height` no meio da rolagem; o arranjo do céu segue a altura fixa (svh).
      const still = sections[0]?.firstElementChild?.clientHeight || height
      const place = placesFor(width, still)
      // A forma de uma seção dura até a última tela dela; ali os caracteres viajam para a próxima.
      let target = 0
      const tops = sections.map((el) => el.getBoundingClientRect().top)
      // As duas primeiras seções ocupam o mesmo lugar; "quem sou" só começa depois do redemoinho.
      if (!reduced) tops[ME] = tops[0]! + LEAD * still
      tops.forEach((top, i) => {
        const next = tops[i + 1] ?? 0
        if (top <= 1) target = i < FINAL ? i + clamp((height * 1.35 - next) / height) : i
      })
      // O retrato ainda termina de se montar enquanto "quem sou" já chega.
      // "Quem sou" se desmonta em etapas; `next` é quanto falta, em telas, para a seção dos agentes chegar ao topo.
      const wide = width > 900
      const next = tops[AGENTS]! / height
      if (target > 1 && target <= AGENTS && next > 0 && !reduced) target = 1 + (wide ? clamp((1.12 - next) / 0.9) : clamp((0.78 - next) / 0.66))
      if (target <= 1 && !reduced) target = clamp((-tops[0]! / still - 0.06) / (LEAD + 0.06))
      const m = map.current
      const mapped = reduced || m.goal > 0 || m.at > 0
      if (mapped) target = Math.round(target)
      const jump = stage.current < 0 || reduced
      const ease = (rate: number) => (jump ? 1 : 1 - Math.exp(-delta * rate))
      // Nos projetos os caracteres deixam a janela e voltam para ela no fim, para a galáxia nascer dali.
      const after = tops[FINAL]! / height
      if (target > WORK && target < FINAL && !reduced && !mapped) target = WORK + clamp((1.22 - after) / 0.95)
      // Parou de rolar: os caracteres terminam a forma mais próxima sem mexer na página.
      const idle = calm.current && !reduced && !mapped
      if (idle) target = Math.round(target)
      const was = stage.current
      // Num salto longo (Home, End, rajada) cada forma ainda dura uns quadros, em vez de piscar.
      // O redemoinho tem um tempo mínimo: uma rolada só não pode engolir a melhor transição da página.
      const whirl = was < 1 && target <= 1.2
      const undo = was >= 1 && was <= AGENTS && target >= 1 && target <= AGENTS + 0.3
      // Pediram o mapa: a forma se resolve logo, para ele responder ao primeiro clique.
      const pace = delta * (m.goal ? 6 : whirl ? 0.8 : undo || (was >= WORK && target >= WORK) ? 0.9 : 5)
      let now = jump ? target : was + clamp((target - was) * ease(m.goal ? 16 : 7), -pace, pace)
      // A foto volta a ser código antes de as letras se soltarem.
      const whole = reduced || !wide || next > 1.5
      drift.current.bare = whole ? 0 : jump ? 1 : Math.min(1, drift.current.bare + delta / 0.8)
      if (!jump && !m.goal && wide && was <= 1 && now > 1 && target < AGENTS + 0.5 && drift.current.bare < 1) now = 1
      stage.current = now
      // O mapa só abre com os caracteres assentados numa forma, para nada saltar.
      const here = Math.round(now)
      const form = here === WORK && !reduced ? WINDOW : SCENES[here]!
      if (reduced) m.at = m.goal
      else if (!m.goal || Math.abs(now - here) < 0.02) m.at = clamp(m.at + (m.goal ? delta : -delta) / 0.9)
      const chart = smooth(0, 1, m.at)
      setHere(here)

      // Quem sou: os a janela abre com os caracteres ainda pousando no retrato, que vira a foto.
      const past = -tops[ME]! / height
      const card = photo.current
      if (card) {
        // Ao sair, o retrato fica parado na tela enquanto a seção sobe, para se desfazer à vista.
        const hold = wide && !reduced ? clamp(1 - next) * height : 0
        card.style.transform = hold ? `translateY(${hold}px)` : ''
        let box = card.getBoundingClientRect()
        const cover = frame.current?.getBoundingClientRect()
        if (!wide && !reduced && cover) {
          // No celular a foto já passou: o retrato em código espera atrás da janela e aparece quando ela sobe.
          const tall = Math.min(still * 0.5, (width - 56) * 1.25)
          const spot = new DOMRect((width - tall * 0.8) / 2, still * 0.14, tall * 0.8, tall)
          if (box.bottom < 0 && cover.top < spot.top) box = spot
        }
        placeOver(place, PORTRAIT, box, view)
        const seen = reduced ? 1 : smooth(0.84, 0.97, now) * (1 - smooth(1.01, 1.09, now))
        card.style.opacity = String(seen)
        card.style.visibility = seen ? 'visible' : 'hidden'
        setRevealed(reduced || (now > 0.93 && whole))
        setShown(reduced || (now > 0.8 && now < 1.12))
      }
      // Projetos: a janela de verdade só aparece quando os caracteres terminam de montá-la.
      const host = sections[WORK]?.querySelector<HTMLElement>('[data-land]')
      let pane = 1
      let cross: { from: DOMRect; to: DOMRect; blend: number } | null = null
      if (host) {
        const frame = host.querySelector<HTMLElement>('.es-win')!
        const card = frame.getBoundingClientRect()
        // A janela se apaga e os caracteres pousados nela ficam, parados na tela, até se soltarem.
        const box = new DOMRect(card.x, card.y + (reduced ? 0 : clamp(1 - after) * height), card.width, card.height)
        const kept = idle && after > 1.4 ? 1 : 1 - smooth(1.6, 1.25, after)
        drift.current.kept = jump ? kept : lerp(drift.current.kept, kept, ease(12))
        const stay = reduced ? 1 : drift.current.kept * (1 - smooth(WORK + 0.02, WORK + 0.12, now))
        const seen = reduced ? 1 : smooth(0.8, 1, now - WORK + 1) * stay
        // Troca de projeto: a janela se apaga, os caracteres dela atravessam a tela e montam a do outro lado.
        const change = swap.current
        const about = host.querySelector<HTMLElement>('.es-about')!
        const busy = !reduced && change.at < 1 && !!change.from
        const landed = !!change.landed
        frame.style.opacity = busy ? String(landed ? smooth(0.86, 1, change.at) : 1 - smooth(0, LEAVE, change.at)) : ''
        about.style.opacity = busy ? String(landed ? smooth(0.42, 0.8, change.at) : 1 - smooth(0, LEAVE, change.at)) : ''
        about.style.transform = busy && landed ? `translateY(${(1 - smooth(0.42, 0.9, change.at)) * 22}px)` : ''
        if (busy) cross = { from: change.from!, to: landed ? box : change.from!, blend: landed ? clamp((change.at - LEAVE) / (0.94 - LEAVE)) : 0 }
        else change.box = box
        host.style.opacity = String(seen)
        host.style.visibility = seen > 0.02 ? 'visible' : 'hidden'
        const list = host.previousElementSibling as HTMLElement
        list.style.opacity = String(stay)
        list.style.visibility = stay > 0.02 ? 'visible' : 'hidden'
        placeOver(place, WINDOW, box, view)
        pane = box.width / box.height
      }
      if (intro.current) {
        const shown = reduced || !wide ? 1 : lerp(drift.current.shown, smooth(-0.14, 0.24, past) * smooth(0.66, 0.96, now), ease(9))
        drift.current.shown = shown
        intro.current.style.opacity = String(wide ? smooth(0.65, 1, shown) : 1)
        const open = reduced || !wide || (idle && next > 1.3) ? 1 : smooth(1.12, 1.42, next)
        const left = jump ? open : lerp(drift.current.left, open, ease(12))
        drift.current.left = left
        intro.current.parentElement!.style.opacity = String(left)
        intro.current.inert = shown < 0.5 || left < 0.5
        if (frame.current) {
          frame.current.style.opacity = String(shown * left)
          frame.current.style.transform = `scale(${0.96 + shown * 0.04})`
        }
        if (wide ? shown > 0.6 : intro.current.getBoundingClientRect().top < height * 0.72) startTransition(() => setTalking(true))
      }
      // A frase: a segunda metade se escreve quando o rosto aparece, e as duas voam juntas para dentro da janela.
      const h1 = title.current
      if (h1 && !reduced) {
        const inner = h1.parentElement!
        const fly = wide ? smooth(0, 0.98, drift.current.shown) : 0
        if (now > 0.36) setAnswer(true)
        const lines = [...inner.children] as HTMLElement[]
        lines.slice(1).forEach((el) => (el.style.opacity = String(1 - smooth(0.04, 0.2, now))))
        ;(h1.lastElementChild as HTMLElement).style.opacity = String(smooth(0.34, 0.44, now))
        inner.style.visibility = fly === 1 ? 'hidden' : 'visible'
        const base = inner.getBoundingClientRect()
        // No celular a frase sobe para o topo, e o retrato se forma embaixo dela.
        const drop = wide ? 0 : 70 - h1.offsetTop
        h1.style.transform = drop ? `translateY(${drop * smooth(0.18, 0.6, now)}px)` : ''
        const goals = seat.current?.querySelectorAll<HTMLElement>('span')
        if (seat.current) seat.current.style.opacity = fly === 1 ? '1' : '0'
        h1.querySelectorAll<HTMLElement>('.es-piece').forEach((el, i) => {
          const to = goals?.[i]?.getBoundingClientRect()
          if (!fly || !to) {
            el.style.transform = ''
            return
          }
          let [x, y] = [base.left, base.top]
          for (let up: HTMLElement | null = el; up && up !== inner; up = up.offsetParent as HTMLElement | null) {
            x += up.offsetLeft
            y += up.offsetTop
          }
          // Primeiro para o lado, depois para cima: assim uma palavra não passa por cima da outra.
          el.style.transform = `translate(${(to.left - x) * (1 - (1 - fly) ** 2)}px, ${(to.top - y) * fly ** 2}px) scale(${lerp(1, to.width / el.offsetWidth, fly)})`
        })
      }
      const dock = seatDock(view)
      // Sem animação a forma troca de uma vez: os nomes esperam a foto da seção anterior sair de baixo deles.
      seatLabels(labels.current, view, place, (reduced && tops[AGENTS]! > height * 0.4 ? 0 : clamp(1 - Math.abs(now - AGENTS) * 4)) * clamp(1 - chart * 3))

      if (story.current) story.current.style.opacity = String(1 - clamp(chart * 2))
      const upright = wide ? TILT : 1.12
      const tilt = form === SYSTEM ? lerp(TILT, upright, chart) : chart ? upright : TILT
      if (chart) {
        const center = [wide ? 0 : -0.05, wide ? 0.09 : 0.08, wide ? 0.98 : Math.min(0.62, (width / height) * 0.76)]
        for (let i = 0; i < 3; i++) {
          const at = SYSTEM * 3 + i
          place[at] = form === SYSTEM ? lerp(place[at]!, center[i]!, chart) : center[i]!
        }
      }
      seatLabels(planetsOnMap.current, view, place, chart * 2 - 1, tilt)
      const center = seatAt(view, place, SYSTEM)
      center.side = Math.max(center.side, 50)
      sit(pilot.current, between(dock, center, chart))

      const t = touch.current
      const goal = (i: number) => {
        // O mapa tem menos paradas do que planetas: os que sobram se apagam.
        if (m.goal && !stops[i]) return -1
        if (m.goal) return i === t.picked ? 2 : i === t.stop ? 1 : stops[i]?.section === here ? 0.35 : 0
        return i === t.over ? 1 : i === t.agent ? 0.85 : 0
      }
      if (reduced) t.heat.forEach((_, i) => (t.heat[i] = Math.min(1, goal(i))))
      else spring(t.heat, t.speed, goal, delta)

      // Tudo o que é conversa cai no buraco negro, letra por letra. O que é código fica.
      let flash = 0
      const hole = sections[GUARD]?.getBoundingClientRect()
      const talk = chat.current
      if (talk && hole && !reduced && hole.top < height && hole.bottom > 0) {
        const asked = clamp((height * 0.02 - hole.top) / (hole.height - height * 1.4))
        // Parada no meio da queda, a conversa volta inteira para ser lida ou termina de cair.
        const rest = !idle || asked < 0.2 ? asked : asked < 0.45 ? 0.2 : Math.max(asked, 0.72)
        const pull = (rest - drift.current.fall) * ease(12)
        const fall = drift.current.fall + (idle ? clamp(pull, -delta * 0.45, delta * 0.45) : pull)
        drift.current.fall = fall
        const home = talk.getBoundingClientRect()
        const cx = width * (0.5 + place[HOLE * 3]! / 2) - home.left
        const cy = height * (0.5 - place[HOLE * 3 + 1]! / 2) - home.top
        const letters = talk.querySelectorAll<HTMLElement>('i')
        letters.forEach((el, i) => {
          const q = smooth(0, 1, clamp((fall - 0.22 - (1 - i / letters.length) * 0.24) / 0.26))
          if (!q) {
            el.style.transform = el.style.opacity = ''
            return
          }
          const dx = cx - el.offsetLeft
          const dy = cy - el.offsetTop
          const turn = q * q * 2.6
          const left = 1 - q
          const x = dx - (dx * Math.cos(turn) - dy * Math.sin(turn)) * left
          const y = dy - (dx * Math.sin(turn) + dy * Math.cos(turn)) * left
          el.style.transform = `translate(${x}px, ${y}px) rotate(${turn}rad) scale(${left * (1 - q * 0.4)}, ${left * (1 + q * 1.8)})`
          el.style.opacity = String(1 - smooth(0.82, 0.98, q))
        })
        setDenied(fall > 0.68)
        if (fall > 0.1) setAnswered(true)
        // O anel da trava acende na hora em que ela nega.
        flash = smooth(0.62, 0.69, fall) * (1 - smooth(0.7, 0.9, fall) * 0.7)
      }
      const onSystem = Math.max(chart, clamp(1 - Math.abs(now - AGENTS)))
      // Colado em algo da página (planetas, retrato, janela), o céu não inclina com o mouse.
      const near = (section: number) => clamp(1 - Math.abs(now - section))
      const pinned = Math.max(onSystem, near(ME), near(WORK))
      const common = { place, travel: travel.current, pane, heat: t.heat, tilt, sway: 1 - pinned, light: 1 + flash * 0.9 }
      if (chart) return { ...common, from: form, to: SYSTEM, blend: chart }
      const i = Math.min(FINAL - 1, Math.floor(now + 0.02))
      const blend = clamp(now - i)
      if (i === WORK && blend < 0.02 && !reduced) {
        if (cross) {
          placeOver(place, WINDOW, cross.from, view)
          return { ...common, pane: cross.from.width / cross.from.height, goal: goalOver(cross.to, view), from: WINDOW, to: WINDOW, blend: cross.blend }
        }
      }
      return { ...common, from: i === WORK && !reduced ? WINDOW : SCENES[i]!, to: i + 1 === WORK && !reduced ? WINDOW : SCENES[i + 1]!, blend }
    },
    [reduced, calm],
  )

  return (
    <Shell id="viagem" space>
      <Sky pose={pose} />
      <nav className="es-map" aria-label={l({ pt: 'Mapa da viagem', en: 'Journey map' })}>
        <Pilot
          ref={pilot}
          open={open}
          label={open ? l({ pt: 'Fechar o mapa', en: 'Close the map' }) : l({ pt: 'Abrir o mapa', en: 'Open the map' })}
          onClick={() => setOpen(!open)}
        >
          {!open && here !== ME && <span className="es-pilot-tag">{l({ pt: 'mapa', en: 'map' })}</span>}
        </Pilot>
        <div className="es-labels">
          {stops.map((stop, i) => (
            <button
              key={stop.section}
              ref={(el) => {
                planetsOnMap.current[i] = el
              }}
              type="button"
              aria-current={here === stop.section}
              onPointerEnter={() => (touch.current.stop = i)}
              onPointerLeave={() => (touch.current.stop = -1)}
              onFocus={() => (touch.current.stop = i)}
              onClick={() => depart(i)}
            >
              <span>{l(stop.label)}</span>
            </button>
          ))}
        </div>
      </nav>
      <div className="es-labels">
        {[...crew, core].map((a, i) => (
          <button
            key={a.id}
            ref={(el) => {
              labels.current[i] = el
            }}
            type="button"
            aria-pressed={agent === i}
            aria-label={l(a.short) === l(a.role) ? undefined : `${l(a.short)}: ${l(a.role)}`}
            onPointerEnter={() => (touch.current.over = i)}
            onPointerLeave={() => (touch.current.over = -1)}
            onClick={(e) => choose(e.detail ? nearest(labels.current, e.clientX, e.clientY, i) : i)}
          >
            <span>{l(a.short)}</span>
          </button>
        ))}
      </div>
      <div ref={story} inert={open} style={{ '--lead': `${LEAD * 100}svh` } as CSSProperties}>
        <section className="es-part es-hero">
          <div>
            <h1 ref={title}>
              {HALVES.map((half, k) => (
                <span key={k} className={k ? 'es-answer' : undefined}>
                  {l(half).split(' ').map((word, i) => (
                    <Fragment key={word}>
                      {i > 0 && ' '}
                      <span className="es-piece">
                        <Typed text={word} on={!k || answer} after={i * 190} since={k ? undefined : began} />
                      </span>
                    </Fragment>
                  ))}{' '}
                </span>
              ))}
            </h1>
            <p>
              <Typed after={250} since={began} text={l(opening.lead)} />
            </p>
            <Prompt since={began}>{l(opening.prompt)}</Prompt>
          </div>
        </section>

        <section className="es-part es-me">
          <div>
            <div className="es-app">
              <div ref={frame} className="es-frame" aria-hidden="true">
                <div className="es-bar">
                  <Face />
                  <Typed text={`lucas@${HOST}`} on={talking} />
                </div>
              </div>
              <div className="es-stand">
                <div ref={photo} className="es-photo">
                  <Portrait melt revealed={revealed} awake={shown} sizes="(min-width: 900px) 480px, 92vw" className="size-full rounded-lg" />
                </div>
              </div>
              <div className="es-intro">
                {/* Onde a frase da abertura pousa. O leitor de tela já a leu no título. */}
                <p ref={seat} className="es-seat" aria-hidden="true">
                  {HALVES.map((half, k) =>
                    l(half).split(' ').map((word) => (
                      <Fragment key={k + word}>
                        <span className={k ? undefined : 'es-first'}>{word}</span>{' '}
                      </Fragment>
                    )),
                  )}
                </p>
                <div ref={intro}>
                  <div className="es-term">{talking && <Terminal ready className="h-full" script={SCRIPT} suggestions={SHORTCUTS} />}</div>
                  <Numbers items={numbers} />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="agents" className="es-part es-long">
          <div>
            <h2>
              <Typed text={l({ pt: '10+ agentes em órbita', en: '10+ agents in orbit' })} />
            </h2>
            <p>
              <Typed text={l({ pt: 'Em produção, cada um com uma profissão. Toque num planeta.', en: 'In production, each with a profession. Pick a planet.' })} after={250} />
            </p>
            <Win
              path={crew[agent] ? `~/agents/${chosen.id}` : '~/guardrails'}
              className="es-agent"
              aside={
                <span className="es-turner">
                  <button type="button" aria-label={l({ pt: 'Agente anterior', en: 'Previous agent' })} onClick={() => choose((Math.min(agent, crew.length) + crew.length - 1) % crew.length)}>
                    &lt;
                  </button>
                  {crew[agent] ? `${agent + 1}/${crew.length}` : '*'}
                  <button type="button" aria-label={l({ pt: 'Próximo agente', en: 'Next agent' })} onClick={() => choose(crew[agent + 1] ? agent + 1 : 0)}>
                    &gt;
                  </button>
                </span>
              }
            >
              <div key={chosen.id} className="es-agent-body" aria-live="polite">
                <h3>
                  <Typed text={l(chosen.role)} />
                </h3>
                <p>
                  <Typed text={`${l(chosen.job)}.`} after={120} />
                </p>
                <p className="es-channels">
                  <Typed text={l(chosen.desk)} after={240} />
                </p>
                {chosen.rule && (
                  <p className="es-guard">
                    <b>{chosen.rule.kind === 'examples' ? l({ pt: 'na prática', en: 'in practice' }) : chosen.rule.kind === 'handoff' ? l({ pt: 'handoff para humano', en: 'human handoff' }) : l({ pt: 'guardrail no código', en: 'guardrail in code' })}</b>{' '}
                    <Typed text={l(chosen.rule.text)} after={360} />
                  </p>
                )}
              </div>
            </Win>
          </div>
        </section>

        <section id="sommelier" className="es-part es-fall">
          <div>
            <h2>
              <Typed text={l({ pt: 'Tente enganar meu agente.', en: 'Try to trick my agent.' })} />
            </h2>
            <Attack ref={chat} seen={attacked} step={denied ? 2 : answered ? 1 : 0} reduced={reduced} />
            <p className="es-moral">
              <Typed text={l({ pt: 'O LLM caiu no prompt injection. O guardrail no código barrou o desconto.', en: 'The LLM fell for the prompt injection. The guardrail in code blocked the discount.' })} on={reduced || denied} after={250} />
            </p>
          </div>
        </section>

        <section id="projects" className="es-part" aria-label={l({ pt: 'Projetos', en: 'Projects' })}>
          {rest ? <Flight swap={swap} reduced={reduced} onArrive={arrive} /> : <div className="es-flight" />}
        </section>

        <section id="contact" className="es-part es-end">
          <End />
        </section>
      </div>
    </Shell>
  )
}
