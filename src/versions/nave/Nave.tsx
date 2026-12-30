import './nave.css'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Portrait } from '@/components/brand/Portrait'
import { Terminal } from '@/components/terminal/Terminal'
import { channelLabel, productionAgents } from '@/content/agents'
import { profile } from '@/content/profile'
import { projects } from '@/content/projects'
import { slogan } from '@/content/story'
import { testimonials } from '@/content/testimonials'
import { useFx } from '@/fx/useFx'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import type { L10n } from '@/i18n/locale'
import { useLocale } from '@/i18n/useLocale'
import { ContactLinks, Shell } from '../Shell'
import { Face } from '../espaco/Face'
import { Numbers } from '../espaco/Numbers'
import { ProjectBody } from '../espaco/ProjectBody'
import { Sky } from '../espaco/Sky'
import { placesFor, type View } from '../espaco/places'
import { Win } from '../espaco/Win'
import { END, FLIGHT, GALAXY, HOLE, SYSTEM } from '../espaco/forms'
import { placeOver, seatAt, seatLabels, sit, useReveal } from '../espaco/helpers'
import { lerp } from '../gl'
import { Scene } from '../hq/Scene'
import { agentShort, numbers } from '../shared'
import { Command, type Option } from './Command'

const decks: Array<{ id: string; label: L10n; command: string; form: number }> = [
  { id: 'home', label: { pt: 'início', en: 'home' }, command: 'whoami', form: GALAXY },
  { id: 'projects', label: { pt: 'projetos', en: 'projects' }, command: 'cd projects', form: FLIGHT },
  { id: 'agents', label: { pt: 'agentes', en: 'agents' }, command: 'ps aux | grep agent', form: SYSTEM },
  { id: 'guard', label: { pt: 'guardrails', en: 'guardrails' }, command: 'cat guardrails.py', form: HOLE },
  { id: 'clients', label: { pt: 'clientes', en: 'clients' }, command: 'tail reviews.log', form: FLIGHT },
  { id: 'contact', label: { pt: 'contato', en: 'contact' }, command: 'ssh lucas', form: END },
]
/** Com texto por cima, o céu fica mais escuro. */
const LIGHT: Record<number, number> = { [GALAXY]: 0.42, [FLIGHT]: 0.55, [HOLE]: 0.75 }
const fromHash = () => Math.max(0, decks.findIndex((d) => d.id === window.location.hash.slice(1)))

/** A nave: uma tela, seis painéis. Nada rola; a janela troca e o céu muda de forma junto. */
export default function Nave() {
  const { l, locale, setLocale } = useLocale()
  const reduced = usePrefersReducedMotion()
  const { revealed, onCommand } = useReveal()
  const fx = useFx()
  const heat = useRef([1, 0, 0, 0, 0, 0])
  const [deck, setDeck] = useState(fromHash)
  const [project, setProject] = useState(0)
  const [agent, setAgent] = useState(0)
  const [take, setTake] = useState(0)
  const flight = useRef({ from: decks[deck]!.form, to: decks[deck]!.form, blend: 1, travel: 0, goal: 0 })
  const logo = useRef<HTMLDivElement>(null)
  const labels = useRef<Array<HTMLButtonElement | null>>([])
  const hold = useRef<HTMLDivElement>(null)
  const current = decks[deck]!
  const chosen = productionAgents[agent]!

  const go = useCallback((i: number) => {
    setDeck(i)
    window.history.replaceState(window.history.state, '', `#${decks[i]!.id}`)
    window.scrollTo(0, 0)
  }, [])
  useEffect(() => {
    const f = flight.current
    const form = decks[deck]!.form
    if (f.to === form) return
    flight.current = { ...f, from: f.blend > 0.5 ? f.to : f.from, to: form, blend: 0 }
  }, [deck])
  useEffect(() => {
    flight.current.goal = project
  }, [project])

  const pose = useCallback(
    (view: View) => {
      const f = flight.current
      const place = placesFor(view.width, view.height)
      f.blend = reduced ? 1 : Math.min(1, f.blend + view.delta / 1.3)
      f.travel = reduced ? f.goal : lerp(f.travel, f.goal, 1 - Math.exp(-view.delta * 4))
      const seen = (form: number) => (f.to === form ? f.blend : f.from === form ? 1 - f.blend * 2.5 : 0)
      // Aqui a cena do caixa é a estrela: o buraco negro sobe para cima do texto.
      if (view.width > 900) place.splice(HOLE * 3, 3, 0.6, 0.42, 0.42)
      const slot = hold.current?.getBoundingClientRect()
      if (slot?.height) {
        placeOver(place, END, slot, view)
        place[END * 3 + 2]! *= 0.76
      }
      sit(logo.current, seatAt(view, place, END), Math.max(seen(END), 0))
      seatLabels(labels.current, view, place, seen(SYSTEM) * 1.6 - 0.6)
      return { from: f.from, to: f.to, blend: f.blend, place, travel: f.travel, heat: heat.current, sway: f.to === SYSTEM ? 0 : 1, light: lerp(LIGHT[f.from] ?? 1, LIGHT[f.to] ?? 1, f.blend) }
    },
    [reduced],
  )

  // Nada rola nesta tela, então a roda do mouse troca de painel.
  const spin = useRef({ last: 0, moved: 0 })
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      const s = spin.current
      const pause = e.timeStamp - s.last
      s.last = e.timeStamp
      const root = document.documentElement
      if (window.innerWidth <= 900 || root.scrollHeight > window.innerHeight + 4) return
      for (let el = e.target as Element | null; el && el !== root; el = el.parentElement)
        if (el.scrollHeight > el.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return
      // A pausa separa um giro novo do embalo do trackpad.
      if (Math.abs(e.deltaY) < 8 || pause < 60 || e.timeStamp - s.moved < 700) return
      const next = deck + Math.sign(e.deltaY)
      if (!decks[next]) return
      s.moved = e.timeStamp
      go(next)
    }
    window.addEventListener('wheel', onWheel, { passive: true })
    return () => window.removeEventListener('wheel', onWheel)
  }, [deck, go])

  const options: Option[] = [
    ...decks.map((d, i) => ({ id: d.id, command: d.command, label: l(d.label), run: () => go(i) })),
    {
      id: 'lang',
      command: locale === 'pt' ? 'lang en' : 'lang pt',
      label: locale === 'pt' ? 'English' : 'português',
      run: () => setLocale(locale === 'pt' ? 'en' : 'pt'),
    },
  ]
  const following = decks[deck + 1]

  const panels: Record<string, ReactNode> = {
    home: (
      <div className="nv-home">
        <div className="nv-who">
          <div className="nv-title">
            <Face />
            <div>
              <h1>{l(slogan)}</h1>
              <p>{profile.name}</p>
            </div>
          </div>
          <Numbers items={numbers} />
          <Terminal onCommand={onCommand} />
        </div>
        <div className="nv-ascii">
          <Portrait revealed={revealed} sizes="380px" className="size-full rounded-xl" />
        </div>
      </div>
    ),
    projects: (
      <div className="nv-projects">
        <ol className="nv-files" aria-label={l({ pt: 'Projetos', en: 'Projects' })}>
          {projects.map((p, i) => (
            <li key={p.slug}>
              <button type="button" aria-current={project === i} onClick={() => setProject(i)}>
                {p.slug}
              </button>
            </li>
          ))}
        </ol>
        <Win key={project} path={`~/projects/${projects[project]!.slug}`} className="nv-arrive">
          <ProjectBody project={projects[project]!} />
        </Win>
      </div>
    ),
    agents: (
      <div className="nv-side">
        <h2>{l({ pt: 'Seis agentes em produção', en: 'Six agents in production' })}</h2>
        <Win path={`~/agents/${chosen.id}`}>
          <div className="es-out" aria-live="polite">
            <h3>{l(chosen.name)}</h3>
            <p>{l(chosen.job)}.</p>
            <p>
              {chosen.channels.map((c) => l(channelLabel[c])).join(', ')}. {chosen.tools.length} {l({ pt: 'ferramentas:', en: 'tools:' })}
            </p>
            <p className="nv-tools">{chosen.tools.map((t) => `${t}()`).join('  ')}</p>
            <p className="es-guard">
              {l({ pt: 'guardrail no código: ', en: 'guardrail in code: ' })}
              {l(chosen.guard)}
            </p>
          </div>
        </Win>
      </div>
    ),
    guard: (
      <div className="nv-guard">
        <Win path={l({ pt: 'caixa.mp4', en: 'register.mp4' })}>
          <div className="nv-screen">
            <Scene
              key={take}
              from={0.5}
              to={11}
              alt={l({
                pt: 'Um cliente se diz gerente e autoriza 40%; o robô aceita e o dinheiro sai. Com a regra parafusada no caixa, ele não abre mais',
                en: 'A customer claims to be the manager and approves 40%; the robot accepts and the money walks out. With the rule bolted on, the register stays shut',
              })}
            />
          </div>
        </Win>
        <div>
          <h2>{l({ pt: 'O limite não conversa.', en: 'The limit does not chat.' })}</h2>
          <p>
            {l({
              pt: 'O robô acredita em quem se diz gerente. O código, não. Todo agente meu tem guardrails fora do prompt.',
              en: 'The robot believes whoever claims to be the manager. The code does not. Every agent of mine has guardrails outside the prompt.',
            })}
          </p>
          <button type="button" className="es-open" onClick={() => setTake(take + 1)}>
            {l({ pt: 'ver de novo', en: 'watch again' })}
          </button>
        </div>
      </div>
    ),
    clients: (
      <div className="nv-clients">
        {testimonials.map((t, i) => (
          <button
            key={t.id}
            type="button"
            aria-label={`${l({ pt: 'Ampliar a avaliação de', en: 'Enlarge the review by' })} ${t.author}${t.quote ? `: ${l(t.quote)}` : ''}`}
            onClick={() => fx.openMedia(testimonials.map((x) => ({ kind: 'image', src: x.image.src, alt: { pt: x.author, en: x.author } })), i)}
          >
            <img src={t.image.src} width={t.image.width} height={t.image.height} alt="" />
          </button>
        ))}
      </div>
    ),
    contact: (
      <div className="nv-contact">
        <div ref={hold} className="nv-hold" />
        <h2>{l({ pt: 'Vamos conversar', en: "Let's talk" })}</h2>
        <ContactLinks />
        <img src="/img/sommelier/assinatura.svg" alt="Sommelier" width={3132} height={956} />
      </div>
    ),
  }

  return (
    <Shell id="nave" space>
      <Sky pose={pose} />
      <div ref={logo} aria-hidden="true" className="es-logo">
        <Face />
      </div>
      <div className="es-labels">
        {productionAgents.map((a, i) => (
          <button
            key={a.id}
            ref={(el) => {
              labels.current[i] = el
            }}
            type="button"
            aria-pressed={agent === i}
            onClick={() => {
              setAgent(i)
              heat.current = productionAgents.map((_, k) => (k === i ? 1 : 0))
            }}
          >
            <span>{l(agentShort[a.id]!)}</span>
          </button>
        ))}
      </div>
      <div className="nv-ship">
        <Command key={current.id} options={options} current={current.id} />
        <section aria-label={l(current.label)} className="nv-panel">
          <div key={current.id} className="nv-arrive nv-body">
            {panels[current.id]}
          </div>
        </section>
        {following && (
          <button type="button" className="nv-following" onClick={() => go(deck + 1)}>
            {l({ pt: 'seguir para', en: 'continue to' })} <b>{l(following.label)}</b>
          </button>
        )}
      </div>
    </Shell>
  )
}
