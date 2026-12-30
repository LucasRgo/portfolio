import { delegationLatency } from '@/content/agents'
import { useLocale } from '@/i18n/useLocale'
import { AgentBot } from './AgentBot'
import { Act, Says, Scene, type Brand, type SceneProps, type Shot } from './Scene'
import { span } from './useTimeline'

const BRAND: Brand = { name: 'OiThaísa', logo: '/img/brands/oithaisa-logo.svg', from: '#013e9c', to: '#03143a', glow: '#29c5f6' }

const SHOTS: Shot[] = [
  { say: { pt: 'O cliente liga e a *IA atende*', en: 'A customer calls, the *AI answers*' }, ms: 2600 },
  { say: { pt: 'Ela conversa por voz, *em tempo real*', en: 'It talks by voice, *in real time*' }, ms: 3800 },
  { say: { pt: 'Outro LLM decide a ação: *tool calling*', en: 'A second LLM picks the action: *tool calling*' }, ms: 4600 },
  { say: { pt: '*Guardrail:* só ferimento real vai para uma pessoa', en: '*Guardrail:* only a real injury goes to a person' }, ms: 5200 },
  { say: { pt: 'A localização chega e *a ajuda sai*', en: 'Location arrives and *help is on the way*' }, ms: 4400 },
]

function Wave({ t, bars = 28, color }: { t: number; bars?: number; color: string }) {
  return (
    <div className="flex h-8 items-center gap-[2px]">
      {Array.from({ length: bars }, (_, i) => {
        const h = 0.25 + Math.abs(Math.sin(i * 1.7 + t * 18)) * 0.75 * (0.5 + 0.5 * Math.sin(i * 0.4 + t * 6))
        return <i key={i} className="w-[3px] rounded-full" style={{ height: `${Math.max(12, h * 100)}%`, background: color }} />
      })}
    </div>
  )
}

const TOOLS = [
  { name: 'buscar_associado', ms: 0.8 },
  { name: 'salvar_ficha', ms: 0.6 },
  { name: 'pedir_localizacao_whatsapp', ms: 1.1 },
]

const INJURY_RE = /sangr|ferid|machuc|desmai/i

function Phrase({ text, scan, verdict }: { text: string; scan: number; verdict: 'ok' | 'hit' }) {
  const words = text.split(' ')
  const upto = Math.floor(scan * words.length)
  return (
    <div className="rounded-lg bg-black/25 p-2">
      <div className="text-[.9em] leading-snug ">
        {words.map((w, i) => {
          const seen = i < upto
          const hit = seen && INJURY_RE.test(w)
          return (
            <span key={i} className={`rounded px-0.5 transition-colors ${hit ? 'bg-red-500 text-white' : seen ? 'text-white' : 'text-white/40'}`}>
              {w}{' '}
            </span>
          )
        })}
      </div>
      <div
        className={`mt-1 font-mono text-[.9em] transition-opacity sm:text-[.9em] ${verdict === 'hit' ? 'text-red-300' : 'text-emerald-300'}`}
        style={{ opacity: scan >= 1 ? 1 : 0 }}
      >
        {verdict === 'hit' ? '✓ transferir_humano()' : '✗ sem_ferimento'}
      </div>
    </div>
  )
}

/** Mapa simples de ruas; o prestador anda pelo caminho até o pino. */
function DispatchMap({ t }: { t: number }) {
  const p = span(t, 0.35, 0.95)
  // caminho em L: (20,90) → (20,40) → (150,40)
  const len1 = 50
  const len2 = 130
  const d = p * (len1 + len2)
  const x = d < len1 ? 20 : 20 + (d - len1)
  const y = d < len1 ? 90 - d : 40
  return (
    <svg viewBox="0 0 180 110" className="h-full w-full">
      <rect width="180" height="110" rx="8" fill="#0b2a5e" />
      {[20, 60, 100, 150].map((xx) => (
        <line key={`v${xx}`} x1={xx} y1="0" x2={xx} y2="110" stroke="#1f4c94" strokeWidth="5" />
      ))}
      {[40, 75].map((yy) => (
        <line key={`h${yy}`} x1="0" y1={yy} x2="180" y2={yy} stroke="#1f4c94" strokeWidth="5" />
      ))}
      <path d="M20 90 V40 H150" fill="none" stroke="#29c5f6" strokeWidth="2.5" strokeDasharray="4 3" opacity={span(t, 0.2, 0.35)} />
      <g transform={`translate(150 40) scale(${span(t, 0, 0.15)})`}>
        <circle r="10" fill="#29c5f6" opacity=".25" />
        <path d="M0 -9 C5 -9 7 -5 7 -2 C7 3 0 9 0 9 C0 9 -7 3 -7 -2 C-7 -5 -5 -9 0 -9Z" fill="#ef4444" />
        <circle cy="-3" r="2.5" fill="#fff" />
      </g>
      <g transform={`translate(${x} ${y})`} opacity={span(t, 0.3, 0.4)}>
        <rect x="-8" y="-5" width="16" height="10" rx="2" fill="#fbbf24" />
        <circle cx="-4" cy="5" r="2" fill="#111" />
        <circle cx="4" cy="5" r="2" fill="#111" />
      </g>
    </svg>
  )
}

export function VoiceAgentScene({ className, ...props }: SceneProps) {
  const { locale } = useLocale()
  const pt = locale === 'pt'
  return (
    <Scene brand={BRAND} shots={SHOTS} label={{ pt: 'uma ligação atendida pelo agente de voz', en: 'a call handled by the voice agent' }} {...props} className={className}>
      {(tl) => (
        <>
          <Says tl={tl} shots={SHOTS} />
          <div className="absolute bottom-[1.4em] left-[.8em] w-[25%]">
            <AgentBot job="tow" s={tl.since(0)} talking={tl.shot < 3} happy={tl.shot === 4} className="w-full" />
          </div>
          <div className="absolute top-[4.5em] right-[1.1em] bottom-[.8em] left-[33%]">
            <Act tl={tl} at={0} className="flex flex-col items-start justify-center gap-2">{(_, t) => (<>
              <span className="flex items-center gap-2 rounded-full bg-emerald-500 px-3 py-1 text-xs font-semibold shadow-lg" style={{ transform: `rotate(${Math.sin(t * 60) * 4}deg)` }}>
                {pt ? 'chamada recebida' : 'incoming call'}
              </span>
              <Wave t={t} color={BRAND.glow} />
              <code className="font-mono text-[.9em] text-white/70 sm:text-[.9em]">Asterisk · 8 kHz</code>
            </>)}</Act>

            <Act tl={tl} at={1} className="flex flex-col justify-center gap-1.5">{(_, t) => (<>
              {[
                { me: false, pt: 'Meu carro parou na BR, tô no acostamento.', en: 'My car died on the highway, I am on the shoulder.', at: 0.05 },
                { me: true, pt: 'Calma, eu te ajudo. Qual é a placa?', en: "Don't worry, I'll help. What's the plate?", at: 0.35 },
                { me: false, pt: 'ABC 1D23.', en: 'ABC 1D23.', at: 0.65 },
              ].map((m) => (
                <span
                  key={m.en}
                  className={`max-w-[88%] rounded-xl px-2 py-1 text-[.9em] transition-all duration-300  ${m.me ? 'self-start bg-white text-slate-900' : 'self-end bg-[#29c5f6]/25'}`}
                  style={{ opacity: span(t, m.at, m.at + 0.08), transform: `translateY(${(1 - span(t, m.at, m.at + 0.08)) * 6}px)` }}
                >
                  {pt ? m.pt : m.en}
                </span>
              ))}
              <div className="mt-1 flex items-center gap-2 font-mono text-[.9em] text-white/60">
                <Wave t={t} bars={14} color="#fff" /> gpt-live · {pt ? 'fala e escuta' : 'speaks & listens'}
              </div>
            </>)}</Act>

            <Act tl={tl} at={2} className="flex flex-col justify-center gap-1.5">{(_, t) => (<>
              <div className="rounded-lg bg-black/35 p-2 font-mono text-[.9em]">
                {TOOLS.map((tool, i) => {
                  const start = 0.05 + i * 0.2
                  const running = t > start && t < start + 0.14
                  const done = t >= start + 0.14
                  return (
                    <div key={tool.name} className="flex items-center justify-between gap-2 py-0.5" style={{ opacity: t > start ? 1 : 0.25 }}>
                      <span className="truncate">
                        <span style={{ color: BRAND.glow }}>→</span> {tool.name}
                      </span>
                      <span className={`whitespace-nowrap ${done ? 'text-emerald-300' : 'text-amber-300'}`}>{done ? `✓ ${tool.ms.toFixed(1).replace('.', pt ? ',' : '.')}s` : running ? '…' : ''}</span>
                    </div>
                  )
                })}
              </div>
              <div className="flex flex-col gap-1" style={{ opacity: span(t, 0.68, 0.78) }}>
                <div className="font-mono text-[.9em] text-white/60">{pt ? 'decisão de tool, por turno' : 'tool decision, per turn'}</div>
                {[
                  { label: pt ? 'no nosso backend' : 'our backend', range: delegationLatency.ours, color: '#34d399' },
                  { label: pt ? 'delegação hospedada' : 'hosted delegation', range: delegationLatency.hosted, color: '#f87171' },
                ].map((r) => (
                  <div key={r.label} className="flex items-center gap-2">
                    <div className="h-2 flex-1 rounded-full bg-white/10">
                      <div className="h-full rounded-full" style={{ width: `${(r.range[1] / 16) * 100 * span(t, 0.72, 0.95)}%`, background: r.color }} />
                    </div>
                    <span className="w-[45%] shrink-0 truncate font-mono text-[.9em] text-white/80">
                      <b className="text-white">{r.range[0]}–{r.range[1]} s</b> {r.label}
                    </span>
                  </div>
                ))}
              </div>
            </>)}</Act>

            <Act tl={tl} at={3} className="flex flex-col justify-center gap-2">{(_, t) => (<>
              <Phrase text={pt ? 'Bati o carro, mas tô no acostamento.' : 'I hit something, but I am on the shoulder.'} scan={span(t, 0.05, 0.35)} verdict="ok" />
              <Phrase text={pt ? 'Meu filho tá sangrando no banco de trás!' : 'My son is bleeding in the back seat!'} scan={span(t, 0.5, 0.8)} verdict="hit" />
            </>)}</Act>

            <Act tl={tl} at={4} className="grid grid-cols-[1fr_1.15fr] items-center gap-2">{(_, t) => (<>
              <div className="flex flex-col gap-1 rounded-lg bg-[#0b141a] p-1.5 text-[.9em]">
                <span className="font-mono text-[.9em] text-emerald-300">WhatsApp</span>
                <span className="self-start rounded-md bg-[#202c33] px-1.5 py-1">{pt ? 'Me manda sua localização 📍' : 'Send me your location 📍'}</span>
                <span className="self-end rounded-md bg-[#005c4b] px-1.5 py-1" style={{ opacity: span(t, 0.1, 0.2) }}>
                  📍 {pt ? 'Localização' : 'Location'}
                </span>
                <span className="self-start rounded-md bg-[#202c33] px-1.5 py-1" style={{ opacity: span(t, 0.55, 0.65) }}>
                  {pt ? 'Guincho a caminho ✅' : 'Tow truck on the way ✅'}
                </span>
              </div>
              <div className="aspect-[18/11] w-full">
                <DispatchMap t={t} />
              </div>
            </>)}</Act>
          </div>
        </>
      )}
    </Scene>
  )
}
