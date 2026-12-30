import { useInView } from 'framer-motion'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Reveal } from '@/components/motion/Reveal'
import { Stats } from '@/components/projects/ProjectCard'
import { EvalsScene } from '@/components/scenes/EvalsScene'
import { VoiceAgentScene } from '@/components/scenes/VoiceAgentScene'
import { agentStats, agents, kioskAgents, productionAgents, channelLabel, type Channel } from '@/content/agents'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useLocale } from '@/i18n/useLocale'
import { SectionHeading } from './SectionHeading'

const CHANNEL_GLYPH: Record<Channel, string> = { voz: '◉', telefone: '☏', whatsapp: '✆', totem: '▣' }
const ROTATE_MS = 4200

/**
 * Os agentes num seletor só, em vez de uma grade de cards: as abas trocam o painel ao lado. Enquanto
 * ninguém mexe, ele passa sozinho de agente em agente; qualquer clique ou tecla assume o controle.
 */
function AgentExplorer() {
  const { l, t } = useLocale()
  const reduced = usePrefersReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { margin: '0px 0px -20% 0px' })
  const [index, setIndex] = useState(0)
  const [manual, setManual] = useState(false)
  const tabs = useRef<Array<HTMLButtonElement | null>>([])
  const agent = agents[index]!

  useEffect(() => {
    if (manual || reduced || !inView) return
    const id = window.setInterval(() => setIndex((i) => (i + 1) % agents.length), ROTATE_MS)
    return () => window.clearInterval(id)
  }, [manual, reduced, inView])

  const pick = (i: number, focus = false) => {
    setManual(true)
    setIndex(i)
    if (focus) tabs.current[i]?.focus()
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const delta = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!delta) return
    e.preventDefault()
    pick((index + delta + agents.length) % agents.length, true)
  }

  return (
    <div ref={ref} className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="border-b border-line px-4 pt-3 pb-2 font-mono text-xs text-muted">
        <span className="text-accent">$</span> ls agentes/ <span className="text-line">#</span> {productionAgents.length} {t.sections.agentsRoster}, {kioskAgents.length} {t.sections.agentsKiosk}
      </div>
      {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus */}
      <div role="tablist" aria-label={t.sections.agents} onKeyDown={onKeyDown} className="flex flex-wrap gap-1.5 px-4 py-3">
        {agents.map((a, i) => (
          <button
            key={a.id}
            ref={(el) => {
              tabs.current[i] = el
            }}
            type="button"
            role="tab"
            id={`agent-tab-${a.id}`}
            aria-selected={i === index}
            aria-controls="agent-panel"
            tabIndex={i === index ? 0 : -1}
            onClick={() => pick(i)}
            className={`relative overflow-hidden rounded-md border px-2 py-1 font-mono text-xs transition-colors ${
              i === index ? 'border-accent/70 bg-accent/15 text-accent' : 'border-line text-muted hover:border-accent/50 hover:text-fg'
            }`}
          >
            {a.id}
            {i === index && !manual && !reduced && inView && (
              <span
                aria-hidden="true"
                key={index}
                className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-accent [animation:agent-timer_var(--ms)_linear_both]"
                style={{ ['--ms' as string]: `${ROTATE_MS}ms` }}
              />
            )}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id="agent-panel"
        aria-labelledby={`agent-tab-${agent.id}`}
        key={agent.id}
        className="rise-in flex flex-1 flex-col gap-3 border-t border-line px-4 py-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-xl leading-tight font-semibold text-fg">{l(agent.name)}</h3>
            <p className="mt-1 text-sm text-muted">{l(agent.job)}</p>
          </div>
          <span className="flex shrink-0 gap-1">
            {agent.channels.map((c) => (
              <span key={c} title={l(channelLabel[c])} className="grid size-7 place-items-center rounded-md border border-line font-mono text-xs text-fg">
                <span aria-hidden="true">{CHANNEL_GLYPH[c]}</span>
                <span className="sr-only">{l(channelLabel[c])}</span>
              </span>
            ))}
          </span>
        </div>
        <ul aria-label={t.sections.agentsTools} className="flex flex-wrap gap-1.5">
          {agent.tools.map((tool, i) => (
            <li key={tool} className="rise-in" style={{ ['--i' as string]: i }}>
              <code className="block rounded border border-line bg-bg/60 px-1.5 py-0.5 font-mono text-[11px] text-accent">{tool}()</code>
            </li>
          ))}
        </ul>
        <p className="mt-auto flex items-start gap-2 rounded-lg border border-warn/30 bg-warn/5 px-3 py-2 font-mono text-xs leading-snug text-fg">
          <span aria-hidden="true" className="text-warn">⛨</span>
          <span>
            <span className="sr-only">{t.sections.agentsGuard}: </span>
            {l(agent.guard)}
          </span>
        </p>
      </div>
    </div>
  )
}

export function AgentsSection() {
  const { t } = useLocale()
  return (
    <section id="agents" aria-labelledby="agents-title" className="relative isolate mx-auto max-w-6xl px-5 pt-14 pb-16 sm:pt-16">
      <SectionHeading id="agents-title" command="ps aux | grep agente" title={t.sections.agents} lead={t.sections.agentsLead} />

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Reveal>
          <VoiceAgentScene className="terminal-glow" />
        </Reveal>
        <Reveal delay={0.1} className="h-full">
          <AgentExplorer />
        </Reveal>
      </div>

      <div className="mt-6 grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <Reveal>
          <Stats stats={agentStats} size="lg" className="grid-cols-2" />
        </Reveal>
        <Reveal delay={0.1}>
          <EvalsScene />
        </Reveal>
      </div>
    </section>
  )
}
