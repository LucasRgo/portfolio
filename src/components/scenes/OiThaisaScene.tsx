import type { L10n } from '@/content/types'
import { productionAgents } from '@/content/agents'
import { useLocale } from '@/i18n/useLocale'
import { AgentBot, type Job } from './AgentBot'
import { Act, Person, Pop, Say, Says, Scene, type Brand, type SceneProps, type Shot } from './Scene'
import { ease, glide, span } from './useTimeline'

const BRAND: Brand = { name: 'OiThaísa', logo: '/img/brands/oithaisa-logo.svg', from: '#013e9c', to: '#03143a', glow: '#29c5f6' }

const SHOTS: Shot[] = [
  { say: { pt: 'Todo cliente chama *ao mesmo tempo.*', en: 'Every customer calls *at the same time.*' }, ms: 2300 },
  { say: { pt: 'Um *agente de IA* atende e resolve na conversa', en: 'An *AI agent* answers and solves it right there' }, ms: 5000 },
  { say: { pt: 'Vários *agentes de IA,* cada um no seu trabalho', en: 'Many *AI agents,* each with its own job' }, ms: 3100 },
  { say: { pt: '*Handoff para humano,* já com o resumo do caso', en: '*Human handoff,* with the case summary ready' }, ms: 2800 },
  { say: { pt: 'Resolvem sozinhos e chamam uma pessoa *quando é a hora.*', en: 'They solve it alone and call a person *when it is time.*' }, ms: 2800 },
]

function Handset() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-[1.1em]">
      <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" />
    </svg>
  )
}

const CHANNEL = {
  whatsapp: { glyph: '✆', bg: '#16a34a' },
  phone: { glyph: <Handset />, bg: '#2563eb' },
  instagram: { glyph: '◎', bg: 'linear-gradient(135deg,#f59e0b,#ec4899,#8b5cf6)' },
  mail: { glyph: '@', bg: '#ea580c' },
} as const
type Channel = keyof typeof CHANNEL

const CALLS: Array<{ ch: Channel; x: number; y: number; r: number; text: L10n }> = [
  { ch: 'phone', x: 1.2, y: 4.6, r: -3, text: { pt: 'Meu carro não liga!', en: "My car won't start!" } },
  { ch: 'whatsapp', x: 13.2, y: 5.4, r: 3, text: { pt: 'Cadê meu boleto?', en: "Where's my bill?" } },
  { ch: 'instagram', x: 2.4, y: 7.7, r: 2, text: { pt: 'Tem consulta hoje?', en: 'Any visit today?' } },
  { ch: 'whatsapp', x: 13.6, y: 8.7, r: -2, text: { pt: 'Perdi o ingresso', en: 'I lost my ticket' } },
  { ch: 'mail', x: 1.4, y: 10.9, r: -2, text: { pt: 'Cobraram 2 vezes', en: 'I was billed twice' } },
  { ch: 'phone', x: 12.6, y: 12, r: 2, text: { pt: 'Alguém me atende?', en: 'Is anyone there?' } },
]

const TOOLS: Array<{ at: number; text: L10n }> = [
  { at: 1.5, text: { pt: 'Localização no WhatsApp', en: 'Location on WhatsApp' } },
  { at: 2.4, text: { pt: 'Chamou o guincho', en: 'Sent the tow truck' } },
]

/** Os agentes de produção de `content/agents`, com o trabalho de cada um em três palavras. */
const TEAM: Array<{ bot: Job; name: L10n; job: L10n }> = [
  { bot: 'tow', name: { pt: 'Guincho 24h', en: 'Roadside 24/7' }, job: { pt: 'guincho enviado', en: 'tow truck sent' } },
  { bot: 'support', name: { pt: 'Suporte ao cliente', en: 'Customer support' }, job: { pt: 'boleto enviado', en: 'bill sent' } },
  { bot: 'medical', name: { pt: 'Secretária médica', en: 'Medical secretary' }, job: { pt: 'consulta marcada', en: 'visit booked' } },
  { bot: 'events', name: { pt: 'Suporte a eventos', en: 'Event support' }, job: { pt: 'ingresso enviado', en: 'ticket resent' } },
  { bot: 'desk', name: { pt: 'Recepcionista', en: 'Receptionist' }, job: { pt: 'chamado aberto', en: 'ticket opened' } },
  { bot: 'hr', name: { pt: 'Assistente de RH', en: 'HR assistant' }, job: { pt: 'dúvida resolvida', en: 'question solved' } },
]

function Icon({ ch }: { ch: Channel }) {
  return (
    <span className="grid size-[1.5em] shrink-0 place-items-center rounded-[.4em] text-white" style={{ background: CHANNEL[ch].bg }}>
      {CHANNEL[ch].glyph}
    </span>
  )
}

function AiTag({ className = '' }: { className?: string }) {
  const { locale } = useLocale()
  return (
    <span className={`rounded-full bg-(--glow) px-[.7em] py-[.2em] font-mono font-extrabold whitespace-nowrap text-[#03143a] ${className}`}>
      {locale === 'pt' ? 'agente de IA' : 'AI agent'}
    </span>
  )
}

/** Voz na linha: as barras andam com o tempo da cena. */
function Wave({ s }: { s: number }) {
  return (
    <span className="inline-flex h-[1em] items-center gap-[.14em]">
      {Array.from({ length: 7 }, (_, i) => (
        <i key={i} className="w-[.17em] rounded-full bg-current" style={{ height: `${25 + 75 * Math.abs(Math.sin(i * 1.3 + s * 9))}%` }} />
      ))}
    </span>
  )
}

export function OiThaisaScene(props: SceneProps) {
  const { l, locale } = useLocale()
  const pt = locale === 'pt'
  return (
    <Scene brand={BRAND} shots={SHOTS} label={{ pt: 'agentes de IA que atendem clientes', en: 'AI agents that serve customers' }} {...props}>
      {(tl) => {
        const solo = tl.since(1)
        const shown = ease(span(solo, 0, 0.5)) * (1 - span(solo, tl.length(1), tl.length(1) + 0.25))
        return (
          <>
            <div className="absolute bottom-[.8em] left-[.9em] flex w-[9em] flex-col items-center" style={{ opacity: shown, transform: `translateY(${(1 - shown) * 2}em)` }}>
              <AgentBot job="tow" s={solo} talking={solo > 3.2} className="w-[7.4em]" />
              <AiTag className="shadow-lg" />
            </div>

            <Says tl={tl} shots={SHOTS.slice(0, -1)} />

            <Act tl={tl} at={0}>
              {(s) => {
                // No fim, todos os chamados correm para onde o agente vai aparecer.
                const pull = glide(span(s, 1.85, 2.5))
                return (
                  <>
                    {CALLS.map((c, i) => {
                      const p = i < 2 ? 1 : ease(span(s, i * 0.2 - 0.2, i * 0.2 + 0.1))
                      const shake = Math.sin(s * 26 + i * 2) * 1.6 * (1 - pull)
                      return (
                        <div
                          key={c.text.en}
                          className="absolute flex items-center gap-[.45em] rounded-[.7em] bg-white py-[.4em] pr-[.7em] pl-[.4em] font-semibold whitespace-nowrap text-slate-900 shadow-lg"
                          style={{
                            left: `${c.x + (4 - c.x) * pull}em`,
                            top: `${c.y + (10 - c.y) * pull}em`,
                            opacity: p * (1 - pull * 0.8),
                            transform: `rotate(${c.r + shake}deg) scale(${(0.7 + p * 0.3) * (1 - pull * 0.6)})`,
                          }}
                        >
                          <Icon ch={c.ch} />
                          {l(c.text)}
                        </div>
                      )
                    })}
                  </>
                )
              }}
            </Act>

            <Act tl={tl} at={1}>
              {(s) => (
                <>
                  <div className="absolute top-[4.4em] right-[1.1em] left-[10.6em] flex flex-col gap-[.5em]">
                    <Pop s={s} at={0.6} className="flex items-center gap-[.5em] self-end rounded-[.8em] rounded-br-none bg-white p-[.45em] font-semibold text-slate-900">
                      <Icon ch="phone" />
                      <span>{pt ? 'Meu carro não liga!' : "My car won't start!"}</span>
                    </Pop>
                    <div className="rounded-[.7em] border border-(--glow)/40 bg-[#021029]/85 px-[.7em] py-[.45em]" style={{ opacity: span(s, 1.1, 1.4) }}>
                      <div className="flex justify-between font-bold">
                        <span className="text-(--glow)">tool calling</span>
                        <span className="flex items-center gap-[.25em] text-emerald-400" style={{ opacity: span(s, 1.9, 2.1) }}>
                          <svg viewBox="0 0 24 24" fill="currentColor" className="size-[1em]">
                            <path d="M12 23s9-4 9-11V5l-9-4-9 4v7c0 7 9 11 9 11z" />
                          </svg>
                          guardrails
                        </span>
                      </div>
                      {TOOLS.map((tool) => {
                        const done = s > tool.at + 0.5
                        return (
                          <div key={tool.at} className="mt-[.25em] flex items-center gap-[.5em]" style={{ opacity: span(s, tool.at, tool.at + 0.15) }}>
                            <span className={`w-[1em] text-center font-bold ${done ? 'text-emerald-400' : 'text-amber-300'}`}>{done ? '✓' : '›'}</span>
                            {l(tool.text)}
                          </div>
                        )
                      })}
                    </div>
                    <Pop s={s} at={3.2} className="flex items-center gap-[.5em] self-start rounded-[.8em] rounded-bl-none bg-(--glow) px-[.7em] py-[.5em] font-bold text-[#03143a]">
                      <Wave s={s} />
                      {pt ? 'Guincho a caminho!' : 'Help is on the way!'}
                    </Pop>
                  </div>
                </>
              )}
            </Act>

            <Act tl={tl} at={2}>
              {(s) => (
                <>
                  <div className="absolute inset-x-[1.1em] top-[4.4em] grid grid-cols-2 gap-[.45em]">
                    {TEAM.map((a, i) => {
                      const done = s > 1.1 + ((i * 5) % 6) * 0.24
                      return (
                        <Pop key={a.name.en} s={s} at={0.3 + i * 0.08} className={`flex items-center gap-[.5em] rounded-[.7em] border px-[.4em] py-[.25em] ${done ? 'border-emerald-400/60 bg-emerald-400/15' : 'border-white/15 bg-black/25'}`}>
                          <AgentBot job={a.bot} s={s + i * 0.4} talking={!done} happy={done} className="w-[2.1em]" />
                          <span className="min-w-0">
                            <b className="flex items-center gap-[.35em] whitespace-nowrap">{l(a.name)}</b>
                            <span className={`block text-[.95em] whitespace-nowrap ${done ? 'text-emerald-300' : 'text-white/70'}`}>
                              {done ? l(a.job) : pt ? 'IA atendendo…' : 'AI answering…'}
                            </span>
                          </span>
                        </Pop>
                      )
                    })}
                  </div>
                </>
              )}
            </Act>

            <Act tl={tl} at={3}>
              {(s) => {
                const go = glide(span(s, 1, 1.7))
                return (
                  <>
                    <div className="absolute inset-x-[1.6em] top-[7.2em] flex items-start justify-between text-center">
                      <div className="flex w-[7em] flex-col items-center gap-[.6em]">
                        <AgentBot job="support" s={s} talking={s < 1.7} className="-mt-[1em] w-[4.6em]" />
                        <AiTag />
                      </div>
                      <div className="flex w-[7em] flex-col items-center gap-[.6em]">
                        <span className="grid size-[4.6em] place-items-end overflow-hidden rounded-full border-[.14em] border-amber-300 bg-amber-300/20 text-amber-200">
                          <Person className="mx-auto size-[3.8em]" />
                        </span>
                        <span className="rounded-full bg-amber-300 px-[.7em] py-[.2em] font-mono font-extrabold text-slate-900">{pt ? 'pessoa' : 'person'}</span>
                      </div>
                    </div>
                    <div className="absolute top-[9.4em] left-[9.2em] h-px w-[8.6em] border-t-2 border-dashed border-white/30" />
                    <Pop
                      s={s}
                      at={0.5}
                      className="absolute top-[5.2em] w-[8.8em] rounded-[.6em] bg-white p-[.6em] text-slate-900 shadow-xl"
                      style={{ left: `${8 + go * 2.8}em` }}
                    >
                      <b className="block text-amber-700">{pt ? 'Resumo da IA' : 'AI summary'}</b>
                      {pt ? 'Cobrada 2 vezes. Quer o estorno.' : 'Billed twice. Wants a refund.'}
                    </Pop>
                  </>
                )
              }}
            </Act>

            <Act tl={tl} at={4}>
              {(s) => (
                <>
                <div className="absolute inset-y-0 right-[1em] grid w-[9.6em] grid-cols-3 content-center gap-x-[.4em] gap-y-[.8em]">
                  {TEAM.map((a, i) => (
                    <Pop key={a.bot} s={s} at={0.2 + i * 0.1}>
                      <AgentBot job={a.bot} s={s + i * 0.4} happy className="w-full" />
                    </Pop>
                  ))}
                </div>
                <div className="absolute inset-y-0 left-[1.1em] flex w-[15em] flex-col justify-center gap-[.9em] pb-[1em]">
                  <Pop s={s} at={0.2} className="flex items-center gap-[.6em]">
                    <b className="font-mono text-[6em] leading-[.8] font-extrabold tracking-[-.06em] text-(--glow)">{productionAgents.length}</b>
                    <b className="text-[1.35em] leading-[1.1]">{pt ? 'agentes de IA em produção' : 'AI agents in production'}</b>
                  </Pop>
                  <Say text={SHOTS[4]!.say} s={s - 0.4} className="text-[1.4em]" />
                </div>
                </>
              )}
            </Act>
          </>
        )
      }}
    </Scene>
  )
}
