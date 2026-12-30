import type { L10n } from '@/content/types'
import { useLocale } from '@/i18n/useLocale'
import { Act, Pop, Say, Says, Scene, type Brand, type SceneProps, type Shot } from './Scene'
import { ease, opening, span } from './useTimeline'

const BRAND: Brand = { name: 'Quality IA', logo: '/img/brands/qualityia-simbolo.webp', symbol: true, from: '#0f3780', to: '#061534', glow: '#6aa5ff' }

const SHOTS: Shot[] = [
  { say: { pt: 'Quem confere só uma amostra *não vê os erros*', en: 'Check only a sample and you *miss the mistakes*' }, ms: 2600 },
  { say: { pt: 'Um *LLM juiz* avalia todas as conversas', en: 'An *LLM judge* grades every conversation' }, ms: 2900 },
  { say: { pt: 'Cada uma ganha nota, *com a prova*', en: 'Each one gets a score, *with evidence*' }, ms: 4000 },
  { say: { pt: 'E aponta onde o *agente de IA* errou', en: 'And it shows where the *AI agent* failed' }, ms: 3200 },
  { say: { pt: 'Nenhum atendimento fica *sem avaliação.*', en: 'No conversation goes *ungraded.*' }, ms: 2900 },
]

const COLS = 9
const ROWS = 5
const SAMPLE = [12, 22, 41]

/** Notas determinísticas para o mural (dados de exemplo). */
const SCORES = (() => {
  let seed = 41
  return Array.from({ length: COLS * ROWS }, () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return Math.round(52 + (seed / 4294967296) * 46)
  })
})()

const tone = (n: number) => (n >= 80 ? '#34d399' : n >= 65 ? '#fbbf24' : '#f87171')

const CRITERIA: Array<{ name: L10n; v: number }> = [
  { name: { pt: 'empatia', en: 'empathy' }, v: 92 },
  { name: { pt: 'clareza', en: 'clarity' }, v: 88 },
  { name: { pt: 'solução', en: 'solution' }, v: 54 },
]

const OWNERS: L10n[] = [
  { pt: 'prompt', en: 'prompt' },
  { pt: 'fluxo', en: 'flow' },
  { pt: 'ferramenta', en: 'tool' },
  { pt: 'voz', en: 'voice' },
]

/** O mural de conversas atravessa os dois primeiros planos: apagado na amostra, aceso com a IA. */
function Wall({ problem, all }: { problem: number; all: number }) {
  return (
    <div className="absolute inset-x-[1.1em] top-[4.5em] grid h-[10.6em] auto-rows-fr gap-[.35em]" style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0,1fr))` }}>
      {SCORES.map((n, i) => {
        const sampled = SAMPLE.includes(i)
        const lit = sampled || ((i * 23) % SCORES.length) / SCORES.length < all
        // Na amostra, os erros piscam sem ninguém olhar.
        const missed = !lit && n < 65
        return (
          <div
            key={i}
            className="grid place-items-center rounded-[.4em] rounded-bl-none font-mono font-extrabold"
            style={{
              background: lit ? tone(n) : missed ? `rgba(248,113,113,${0.1 + problem * 0.35})` : 'rgba(255,255,255,.09)',
              color: lit ? '#061534' : '#fecaca',
              boxShadow: sampled && all === 0 ? '0 0 0 .16em #fff' : 'none',
            }}
          >
            {lit ? n : missed && problem > 0.5 ? '!' : ''}
          </div>
        )
      })}
    </div>
  )
}

export function QualityScene(props: SceneProps) {
  const { l, locale } = useLocale()
  const pt = locale === 'pt'
  return (
    <Scene brand={BRAND} shots={SHOTS} label={{ pt: 'uma IA que avalia todos os atendimentos', en: 'an AI that grades every conversation' }} {...props}>
      {(tl) => {
        const reach = tl.since(1)
        const all = ease(span(reach, 0.3, 2.1))
        const wallOut = span(reach, tl.length(1), tl.length(1) + 0.25)
        return (
          <>
            {tl.shot < 2 || wallOut < 1 ? (
              <div className="absolute inset-0" style={{ opacity: opening(tl) * (1 - wallOut), transform: `scale(${1 + wallOut * 0.15})` }}>
                <Wall problem={span(tl.since(0), 0.2, 1.1)} all={all} />
                <div className="absolute top-[7.2em] left-1/2 -translate-x-1/2 rounded-[.7em] bg-[#061534] px-[1em] py-[.7em] shadow-2xl" style={{ opacity: span(reach, 0.2, 0.5) }}>
                  <b className="font-mono text-[3.6em] leading-none tracking-[-.06em] text-emerald-400">{Math.round(all * 100)}%</b>
                </div>
              </div>
            ) : null}


            <Says tl={tl} shots={SHOTS.slice(0, -1)} />

            <Act tl={tl} at={2}>
              {(s) => (
                <>
                  <div className="absolute inset-x-[1.1em] top-[4.5em] grid grid-cols-[1.1fr_1fr] gap-[1.2em]">
                    <div className="flex flex-col gap-[.5em]">
                      <Pop s={s} at={0.4} className="self-end rounded-[.7em] rounded-br-none bg-blue-600 px-[.7em] py-[.5em]">
                        {pt ? 'Posso ajudar?' : 'Can I help?'}
                      </Pop>
                      <Pop s={s} at={0.7} className="rounded-[.7em] rounded-bl-none bg-white px-[.7em] py-[.5em] text-slate-900">
                        {pt ? 'Liguei 3 vezes. ' : 'Called 3 times. '}
                        <mark className="font-semibold text-slate-900" style={{ background: `linear-gradient(#fca5a5,#fca5a5) no-repeat 0/${span(s, 1.7, 2.2) * 100}% 100%` }}>
                          {pt ? 'Penso em cancelar.' : 'I may cancel.'}
                        </mark>
                      </Pop>
                    </div>
                    <div className="flex flex-col gap-[.5em]">
                      {CRITERIA.map((c, i) => {
                        const p = ease(span(s, 0.9 + i * 0.25, 1.6 + i * 0.25))
                        return (
                          <div key={c.name.en}>
                            <div className="flex justify-between">
                              <span>{l(c.name)}</span>
                              <b className="font-mono">{Math.round(c.v * p)}</b>
                            </div>
                            <div className="mt-[.15em] h-[.5em] overflow-hidden rounded-full bg-white/15">
                              <div className="h-full rounded-full" style={{ width: `${c.v * p}%`, background: tone(c.v) }} />
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                  <Pop s={s} at={2.5} className="absolute inset-x-[1.1em] bottom-[1.1em] flex items-center gap-[.6em] rounded-[.7em] bg-red-600 px-[.8em] py-[.6em] text-[1.1em] shadow-xl">
                    <b className="grid size-[1.5em] shrink-0 place-items-center rounded-full bg-white text-red-600">!</b>
                    <b>{pt ? 'Risco de cancelamento: alerta aberto' : 'Churn risk: alert raised'}</b>
                  </Pop>
                </>
              )}
            </Act>

            <Act tl={tl} at={3}>
              {(s) => (
                <>
                  <div className="absolute inset-x-[1.1em] top-[4.8em] flex flex-col gap-[.9em]">
                    <Pop s={s} at={0.4} className="flex items-center gap-[.7em]">
                      <span className="shrink-0 rounded-full bg-(--glow) px-[.7em] py-[.2em] font-mono font-extrabold text-[#061534]">{pt ? 'agente de IA' : 'AI agent'}</span>
                      <span className="rounded-[.7em] rounded-bl-none bg-white px-[.7em] py-[.5em] text-slate-900">{pt ? 'Seu plano cobre tudo.' : 'Your plan covers it all.'}</span>
                    </Pop>
                    <Pop s={s} at={1} className="flex items-center gap-[.6em] text-[1.15em] font-bold text-red-300">
                      <span className="grid size-[1.5em] place-items-center rounded-full bg-red-500 text-white">✗</span>
                      {pt ? 'Inventou uma informação' : 'Made up information'}
                    </Pop>
                    <div style={{ opacity: span(s, 1.4, 1.7) }}>
                      <div className="mb-[.5em] text-white/80">{pt ? 'Onde corrigir:' : 'Where to fix it:'}</div>
                      <div className="flex gap-[.45em] font-mono font-bold">
                        {OWNERS.map((o, i) => {
                          const hit = i === 0 && s > 2
                          return (
                            <span key={o.en} className={`rounded-full border px-[.75em] py-[.25em] ${hit ? 'border-emerald-400 bg-emerald-400 text-[#061534]' : 'border-white/30 text-white/70'}`}>
                              {l(o)}
                            </span>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </Act>

            <Act tl={tl} at={4}>
              {(s) => (
                <div className="flex h-full flex-col justify-center gap-[1.1em] px-[1.1em] pb-[1em]">
                  <Say text={SHOTS[4]!.say} s={s} className="text-[1.9em]" />
                  <div className="grid grid-cols-2 gap-[1em]">
                    <Pop s={s} at={0.7}>
                      <b className="block font-mono text-[2.9em] leading-none font-extrabold tracking-[-.07em] whitespace-nowrap [word-spacing:-.3em] text-emerald-400">{pt ? '210 mil+' : '210k+'}</b>
                      <span className="mt-[.4em] block text-[1.1em]">{pt ? 'avaliações feitas por LLM' : 'LLM evaluations'}</span>
                    </Pop>
                    <Pop s={s} at={0.95}>
                      <b className="block font-mono text-[2.9em] leading-none font-extrabold tracking-[-.07em] text-emerald-400">−73%</b>
                      <span className="mt-[.4em] block text-[1.1em]">{pt ? 'no custo de IA por avaliação' : 'AI cost per evaluation'}</span>
                    </Pop>
                  </div>
                </div>
              )}
            </Act>
          </>
        )
      }}
    </Scene>
  )
}
