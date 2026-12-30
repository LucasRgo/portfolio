import type { L10n } from '@/content/types'
import { useLocale } from '@/i18n/useLocale'
import { Act, Person, Pop, Say, Says, Scene, type Brand, type SceneProps, type Shot } from './Scene'
import { ease, glide, span } from './useTimeline'

const BRAND: Brand = { name: 'Growthflix', logo: '/img/brands/growthflix-simbolo.webp', symbol: true, from: '#063a52', to: '#010b18', glow: '#2ad4e0' }

const SHOTS: Shot[] = [
  { say: { pt: 'Quem da equipe já fez *o treinamento?*', en: 'Who on the team *finished* the training?' }, ms: 2300 },
  { say: { pt: '*Multitenant:* cada empresa com sua plataforma', en: '*Multitenant:* each company on its own platform' }, ms: 3300 },
  { say: { pt: 'A pessoa assiste e sai com *certificado*', en: 'People watch and leave *certified*' }, ms: 3700 },
  { say: { pt: 'O recrutamento fica no *mesmo lugar*', en: 'Hiring lives in the *same place*' }, ms: 2700 },
  { say: { pt: 'Treinar e contratar, *tudo num sistema só.*', en: 'Training and hiring, *all in one system.*' }, ms: 2900 },
]

const TENANTS = [
  { sub: 'acme', a: '#0e7490', b: '#22d3ee', name: 'Acme' },
  { sub: 'aurora', a: '#9a3412', b: '#fb923c', name: 'Aurora' },
  { sub: 'nexo', a: '#4c1d95', b: '#a78bfa', name: 'Nexo' },
]

const TRACKS: L10n[] = [
  { pt: 'Vendas', en: 'Sales' },
  { pt: 'Segurança', en: 'Safety' },
  { pt: 'Liderança', en: 'Leadership' },
]

const STAGES: L10n[] = [
  { pt: 'inscrita', en: 'applied' },
  { pt: 'entrevista', en: 'interview' },
  { pt: 'contratada', en: 'hired' },
]

export function GrowthflixScene(props: SceneProps) {
  const { l, locale } = useLocale()
  const pt = locale === 'pt'
  return (
    <Scene brand={BRAND} shots={SHOTS} label={{ pt: 'a plataforma de treinamento das empresas', en: 'the training platform for companies' }} {...props}>
      {(tl) => (
        <>
          <Says tl={tl} shots={SHOTS.slice(0, -1)} />

          <Act tl={tl} at={0}>
            {(s) => (
              <>
                <div className="absolute inset-x-[1.1em] top-[6.4em] flex justify-between">
                  {[0, 1, 2, 3, 4].map((i) => {
                    const p = i === 0 ? 1 : ease(span(s, i * 0.22, i * 0.22 + 0.35))
                    return (
                      <div key={i} className="relative grid w-[4.4em] place-items-center" style={{ transform: `translateY(${Math.sin(s * 3 + i) * 0.2}em)` }}>
                        <b
                          className="grid size-[2.2em] place-items-center rounded-full bg-amber-300 font-mono text-[1.3em] text-[#010b18]"
                          style={{ opacity: p, transform: `scale(${0.4 + p * 0.6})` }}
                        >
                          ?
                        </b>
                        <Person className="mt-[.5em] size-[4.4em] text-white/35" />
                      </div>
                    )
                  })}
                </div>
              </>
            )}
          </Act>

          <Act tl={tl} at={1}>
            {(s) => {
              const tenant = TENANTS[Math.min(2, Math.floor(span(s, 0.4, 3.1) * 3))]!
              return (
                <>
                  <div className="absolute inset-x-[1.1em] top-[4.4em] bottom-[1em] flex flex-col overflow-hidden rounded-[.7em] border border-white/15 bg-[#020b14]">
                    <div className="border-b border-white/10 px-[.8em] py-[.45em] font-mono">
                      <b className="transition-colors duration-500" style={{ color: tenant.b }}>{tenant.sub}</b>
                      <span className="text-white/70">.growthflix.com.br</span>
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-[.8em] transition-colors duration-500" style={{ backgroundColor: tenant.a }}>
                      <div className="text-[1.7em] font-extrabold">{tenant.name}</div>
                      <div className="grid grid-cols-3 gap-[.6em]">
                        {TRACKS.map((track) => (
                          <div key={track.en} className="rounded-[.5em] p-[.6em] font-semibold text-[#010b18] transition-colors duration-500" style={{ backgroundColor: tenant.b }}>
                            <span className="mb-[.2em] block text-[1.2em]">▶&#xFE0E;</span>
                            {l(track)}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )
            }}
          </Act>

          <Act tl={tl} at={2}>
            {(s) => {
              const watched = glide(span(s, 0.4, 1.8))
              const paper = ease(span(s, 1.9, 2.4))
              return (
                <>
                  <div
                    className="absolute inset-x-[3.4em] top-[4.5em] h-[10em] overflow-hidden rounded-[.7em] border border-white/15 bg-gradient-to-br from-[#0e7490] to-[#020b14]"
                    style={{ opacity: 1 - paper * 0.65, transform: `scale(${1 - paper * 0.1})` }}
                  >
                    <Person className="absolute bottom-0 left-1/2 size-[7.4em] -translate-x-1/2 text-white/25" />
                    <div className="absolute inset-x-[.8em] bottom-[.7em]">
                      <div className="mb-[.4em] flex justify-between font-semibold">
                        <span>{pt ? 'Aula em vídeo' : 'Video lesson'}</span>
                        <span className="font-mono">{Math.round(watched * 100)}%</span>
                      </div>
                      <div className="h-[.5em] rounded-full bg-white/25">
                        <div className="h-full rounded-full bg-(--glow)" style={{ width: `${watched * 100}%` }} />
                      </div>
                    </div>
                  </div>
                  <div
                    className="absolute top-[5.2em] left-[5em] w-[17em] rounded-[.4em] bg-[#fdfaf3] p-[1.1em] text-center text-slate-800 shadow-2xl"
                    style={{ opacity: paper, transform: `translateY(${(1 - paper) * 6}em) rotate(${(1 - paper) * -8 - 1.5}deg)` }}
                  >
                    <div className="font-mono tracking-[.15em] text-slate-600 uppercase">{pt ? 'certificado' : 'certificate'}</div>
                    <div className="mt-[.35em] font-serif text-[1.8em]">Ana Exemplo</div>
                    <div className="mt-[.35em]">{pt ? 'concluiu a trilha Vendas' : 'completed the Sales track'}</div>
                    <b className="absolute -right-[1em] -bottom-[1em] grid size-[3.2em] place-items-center rounded-full bg-(--glow) text-[1.1em] text-[#010b18] shadow-lg" style={{ transform: `scale(${ease(span(s, 2.5, 2.8))})` }}>
                      PDF
                    </b>
                  </div>
                </>
              )
            }}
          </Act>

          <Act tl={tl} at={3}>
            {(s) => {
              const step = glide(span(s, 0.7, 1.1)) + glide(span(s, 1.5, 1.9))
              return (
                <>
                  <div className="absolute inset-x-[1.1em] top-[4.9em] grid h-[9.6em] grid-cols-3 gap-[.6em]">
                    {STAGES.map((stage, i) => (
                      <div key={stage.en} className={`rounded-[.7em] border p-[.6em] text-center font-semibold ${step >= i ? 'border-(--glow)/70 bg-(--glow)/15' : 'border-white/15 bg-white/5 text-white/70'}`}>
                        {l(stage)}
                      </div>
                    ))}
                  </div>
                  <div
                    className="absolute top-[7.6em] flex w-[6.4em] flex-col items-center rounded-[.6em] bg-white p-[.6em] text-slate-900 shadow-xl"
                    style={{ left: `${1.9 + step * 8.45}em`, transform: `rotate(${Math.sin(step * Math.PI) * 7}deg)` }}
                  >
                    <Person className="size-[2.8em] text-[#0e7490]" />
                    <b className="mt-[.3em]">Bia {step >= 2 && <span className="text-emerald-600">✓</span>}</b>
                  </div>
                </>
              )
            }}
          </Act>

          <Act tl={tl} at={4}>
            {(s) => (
              <div className="flex h-full flex-col justify-center gap-[1.1em] px-[1.1em] pb-[1em]">
                <Say text={SHOTS[4]!.say} s={s} className="text-[1.8em]" />
                <Pop s={s} at={0.7} className="flex items-center gap-[1em]">
                  <b className="font-mono text-[4em] leading-none font-extrabold tracking-[-.07em] whitespace-nowrap [word-spacing:-.3em] text-(--glow)">{pt ? '2 mil+' : '2k+'}</b>
                  <span className="text-[1.2em]">{pt ? 'consultores formados em menos de 4 meses' : 'consultants trained in under 4 months'}</span>
                </Pop>
              </div>
            )}
          </Act>
        </>
      )}
    </Scene>
  )
}
