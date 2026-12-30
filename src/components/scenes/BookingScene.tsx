import type { L10n } from '@/content/types'
import { useLocale } from '@/i18n/useLocale'
import { Act, Pop, Say, Says, Scene, type Brand, type SceneProps, type Shot } from './Scene'
import { ease, span } from './useTimeline'

const BRAND: Brand = {
  name: 'AgendAI',
  mark: (
    <b className="flex items-center text-[1.15em] tracking-tight">
      Agend<span className="ml-[.08em] rounded-[.2em] bg-(--glow) px-[.2em] text-[#1c0d02]">AI</span>
    </b>
  ),
  from: '#7c3505',
  to: '#170a03',
  glow: '#ffa51f',
}

const SHOTS: Shot[] = [
  { say: { pt: 'Mãos ocupadas e o *WhatsApp chamando*', en: 'Hands busy and *WhatsApp keeps buzzing*' }, ms: 2400 },
  { say: { pt: 'O *agente de IA* conversa e agenda sozinho', en: 'The *AI agent* chats and books by itself' }, ms: 5200 },
  { say: { pt: 'Pagamentos e caixa *no mesmo painel*', en: 'Payments and cash *on one dashboard*' }, ms: 2900 },
  { say: { pt: 'O salão trabalha. *A IA cuida da agenda.*', en: 'The salon works. *AI runs the calendar.*' }, ms: 2800 },
]

const ASKS: Array<{ x: number; y: number; text: L10n }> = [
  { x: 10.4, y: 4.6, text: { pt: 'Tem horário hoje?', en: 'Any slot today?' } },
  { x: 11.6, y: 7.1, text: { pt: 'Dá pra remarcar?', en: 'Can I reschedule?' } },
  { x: 10.2, y: 9.6, text: { pt: 'Quanto é a barba?', en: 'How much for a beard?' } },
  { x: 11.8, y: 12.1, text: { pt: 'Oi? Alguém aí?', en: 'Hi? Anyone there?' } },
]

const CHAT: Array<{ at: number; bot?: boolean; text: L10n }> = [
  { at: 0.5, text: { pt: 'Tem corte amanhã?', en: 'Haircut tomorrow?' } },
  { at: 1.4, bot: true, text: { pt: 'Tenho 14h ou 16h.', en: 'I have 2 or 4 pm.' } },
  { at: 2.4, text: { pt: '16h!', en: '4 pm!' } },
  { at: 3.3, bot: true, text: { pt: 'Agendado ✓', en: 'Booked ✓' } },
]

const SLOTS: Array<{ time: L10n; who: string }> = [
  { time: { pt: '14h', en: '2 pm' }, who: '' },
  { time: { pt: '15h', en: '3 pm' }, who: 'Caio' },
  { time: { pt: '16h', en: '4 pm' }, who: 'Rafa' },
  { time: { pt: '17h', en: '5 pm' }, who: 'Léo' },
]

/** Tesoura: as lâminas abrem e fecham com o tempo da cena. */
function Scissors({ s }: { s: number }) {
  const a = 9 + Math.abs(Math.sin(s * 6)) * 15
  return (
    <svg viewBox="0 0 80 100" className="h-full" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round">
      {[a, -a].map((deg) => (
        <g key={deg} transform={`rotate(${deg} 40 52)`}>
          <path d="M40 74V8" />
          <circle cx="40" cy="84" r="10" />
        </g>
      ))}
    </svg>
  )
}

export function BookingScene(props: SceneProps) {
  const { l, locale } = useLocale()
  const pt = locale === 'pt'
  return (
    <Scene brand={BRAND} shots={SHOTS} label={{ pt: 'um agente de IA que agenda pelo WhatsApp', en: 'an AI agent that books over WhatsApp' }} {...props}>
      {(tl) => (
        <>
          <Says tl={tl} shots={SHOTS.slice(0, -1)} />

          <Act tl={tl} at={0}>
            {(s) => (
              <>
                <div className="absolute top-[5em] left-[1.4em] h-[9.4em] text-(--glow)">
                  <Scissors s={s} />
                </div>
                {ASKS.map((a, i) => {
                  const p = i === 0 ? 1 : ease(span(s, i * 0.4, i * 0.4 + 0.3))
                  return (
                    <div
                      key={a.text.en}
                      className="absolute flex items-center gap-[.5em] rounded-[.8em] rounded-bl-none bg-white p-[.4em] pr-[.8em] font-semibold whitespace-nowrap text-slate-900 shadow-lg"
                      style={{ left: `${a.x}em`, top: `${a.y}em`, opacity: p, transform: `scale(${0.7 + p * 0.3}) rotate(${Math.sin(s * 24 + i * 2) * 1.5}deg)` }}
                    >
                      <span className="grid size-[1.5em] place-items-center rounded-full bg-[#16a34a] text-white">✆</span>
                      {l(a.text)}
                    </div>
                  )
                })}
              </>
            )}
          </Act>

          <Act tl={tl} at={1}>
            {(s) => {
              const typing = CHAT.find((m) => m.bot && s > m.at - 0.55 && s < m.at)
              return (
                <>
                  <div className="absolute top-[4.4em] bottom-[1em] left-[1.1em] flex w-[14.2em] flex-col gap-[.3em] rounded-[.8em] bg-[#0b141a] p-[.5em]">
                    <div className="flex items-center gap-[.5em] pb-[.1em]">
                      <span className="rounded-full bg-(--glow) px-[.6em] py-[.1em] font-mono font-extrabold text-[#1c0d02]">{pt ? 'agente de IA' : 'AI agent'}</span>
                      <span className="text-emerald-400">{typing ? (pt ? 'digita…' : 'typing…') : 'online'}</span>
                    </div>
                    {CHAT.map((m) => (
                      <Pop key={m.at} s={s} at={m.at} className={`max-w-[92%] rounded-[.7em] px-[.65em] py-[.2em] ${m.bot ? 'self-start rounded-bl-none bg-(--glow) font-semibold text-[#1c0d02]' : 'self-end rounded-br-none bg-[#005c4b]'}`}>
                        {l(m.text)}
                      </Pop>
                    ))}
                  </div>
                  <div className="absolute top-[4.4em] right-[1.1em] bottom-[1em] flex w-[9.8em] flex-col gap-[.4em] rounded-[.8em] bg-white p-[.6em] text-slate-900">
                    <b>{pt ? 'Amanhã' : 'Tomorrow'}</b>
                    {SLOTS.map((slot, i) => {
                      const booked = i === 2
                      const p = booked ? ease(span(s, 3.4, 3.8)) : 1
                      const taken = slot.who && p > 0
                      return (
                        <div key={slot.time.en} className="flex flex-1 items-center gap-[.5em]">
                          <span className="w-[2.6em] shrink-0 font-mono whitespace-nowrap text-slate-600">{l(slot.time)}</span>
                          <span
                            className={`flex h-full flex-1 items-center rounded-[.4em] px-[.5em] font-bold ${taken ? (booked ? 'bg-(--glow)' : 'bg-slate-200') : 'border border-dashed border-slate-400 font-normal text-slate-500'}`}
                            style={{ transform: booked && p > 0 ? `scale(${1.25 - p * 0.25})` : undefined }}
                          >
                            {taken ? slot.who : pt ? 'livre' : 'free'}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </>
              )
            }}
          </Act>

          <Act tl={tl} at={2}>
            {(s) => (
              <>
                <div className="absolute inset-x-[1.1em] top-[4.6em] bottom-[1em] grid grid-cols-[1fr_1.1fr] gap-[.8em] text-slate-900">
                  <div className="flex flex-col gap-[.5em] rounded-[.8em] bg-white p-[.8em]">
                    <b>{pt ? 'Recorrentes' : 'Recurring'}</b>
                    {['Caio', 'Rafa', 'Léo'].map((who, i) => (
                      <div key={who} className="flex flex-1 items-center justify-between rounded-[.4em] bg-slate-100 px-[.6em] font-semibold">
                        <span className="flex items-center gap-[.4em]">
                          <svg viewBox="0 0 20 20" fill="none" stroke="#c2410c" strokeWidth="3" className="size-[1em]" style={{ transform: `rotate(${ease(span(s, 0.5 + i * 0.35, 1 + i * 0.35)) * 360}deg)` }}>
                            <path d="M16.5 10a6.5 6.5 0 1 1-2.2-4.9M16.5 1.5v5h-5" />
                          </svg>
                          {who}
                        </span>
                        <span className="text-emerald-700" style={{ opacity: span(s, 0.9 + i * 0.35, 1 + i * 0.35) }}>
                          {pt ? 'pago ✓' : 'paid ✓'}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-col rounded-[.8em] bg-white p-[.8em]">
                    <b>{pt ? 'Caixa do mês' : 'Cash this month'}</b>
                    <div className="mt-[.6em] flex flex-1 items-end gap-[.5em] border-b-2 border-slate-300">
                      {[38, 52, 47, 68, 82, 96].map((h, i) => (
                        <i key={h} className="flex-1 rounded-t-[.25em] bg-gradient-to-t from-[#f97316] to-(--glow)" style={{ height: `${h * ease(span(s, 0.5 + i * 0.13, 1.2 + i * 0.13))}%` }} />
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}
          </Act>

          <Act tl={tl} at={3}>
            {(s) => (
              <div className="flex h-full items-center gap-[1.4em] px-[1.1em] pb-[1em]">
                <div className="h-[10em] shrink-0 text-(--glow)">
                  <Scissors s={s} />
                </div>
                <div className="flex flex-col items-start gap-[1em]">
                  <Say text={SHOTS[3]!.say} s={s} className="text-[1.85em]" />
                  <Pop s={s} at={1} className="flex items-center gap-[.5em] rounded-full bg-emerald-400 px-[.9em] py-[.35em] font-bold whitespace-nowrap text-[#04130b]">
                    {pt ? 'multitenant, em produção' : 'multitenant, in production'}
                  </Pop>
                </div>
              </div>
            )}
          </Act>
        </>
      )}
    </Scene>
  )
}
