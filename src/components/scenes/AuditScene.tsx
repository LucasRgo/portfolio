import { useLocale } from '@/i18n/useLocale'
import { Act, Pop, Say, Says, Scene, type Brand, type SceneProps, type Shot } from './Scene'
import { ease, glide, opening, span } from './useTimeline'

const BRAND: Brand = { name: 'audit', from: '#0d2417', to: '#040806', glow: '#2bff4a' }

const SHOTS: Shot[] = [
  { say: { pt: 'Antes, o erro ia *direto para o ar*', en: 'Before, bugs went *straight live*' }, ms: 2700 },
  { say: { pt: '*Quality gate:* todo código passa por testes', en: '*Quality gate:* all code goes through tests' }, ms: 3000 },
  { say: { pt: 'O *CI/CD* só libera se tudo estiver verde', en: '*CI/CD* ships only when all is green' }, ms: 2800 },
  { say: { pt: 'O plano do banco: copiar, *conferir* e só então trocar', en: 'The database plan: copy, *verify,* then switch' }, ms: 3300 },
  { say: { pt: 'O erro para *antes de chegar no cliente.*', en: 'Bugs stop *before they reach customers.*' }, ms: 2700 },
]

const RED = '#f87171'
const GREEN = '#2bff4a'

function Server({ color, label }: { color: string; label: string }) {
  return (
    <div className="absolute top-[6.4em] right-[1.1em] w-[5.6em] text-center">
      <div className="flex flex-col gap-[.3em] rounded-[.6em] border-[.16em] bg-black/50 p-[.4em]" style={{ borderColor: color, boxShadow: `0 0 1.4em ${color}55` }}>
        {[0, 1, 2].map((i) => (
          <span key={i} className="flex h-[1.05em] items-center rounded-[.25em] bg-white/10 px-[.4em]">
            <i className="size-[.5em] rounded-full" style={{ background: color }} />
          </span>
        ))}
      </div>
      <b className="mt-[.5em] block" style={{ color }}>
        {label}
      </b>
    </div>
  )
}

function Code({ x, bad, shake = 0, opacity = 1 }: { x: number; bad: boolean; shake?: number; opacity?: number }) {
  const color = bad ? RED : GREEN
  return (
    <div
      className="absolute top-[7.1em] grid h-[2.9em] w-[3.8em] place-items-center rounded-[.5em] border-[.16em] bg-[#07100a] font-mono"
      style={{ left: `${x + shake}em`, borderColor: color, color, opacity }}
    >
      <b className="text-[1.3em]">{bad ? '✗' : '✓'}</b>
    </div>
  )
}

function Database({ color, label, fill }: { color: string; label: string; fill: number }) {
  return (
    <div className="w-[7em] text-center">
      <svg viewBox="0 0 70 72" className="w-full">
        <path d="M5 14v44c0 6 13 11 30 11s30-5 30-11V14" fill="#07100a" stroke={color} strokeWidth="2" />
        <clipPath id={`db-${label}`}>
          <rect x="0" y={70 - fill * 56} width="70" height="72" />
        </clipPath>
        <path d="M5 14v44c0 6 13 11 30 11s30-5 30-11V14" fill={color} opacity=".35" clipPath={`url(#db-${label})`} />
        <ellipse cx="35" cy="14" rx="30" ry="10" fill="#0d2417" stroke={color} strokeWidth="2" />
      </svg>
      <b className="mt-[.4em] block">{label}</b>
    </div>
  )
}

export function AuditScene(props: SceneProps) {
  const { locale } = useLocale()
  const pt = locale === 'pt'
  return (
    <Scene brand={BRAND} shots={SHOTS} label={{ pt: 'testes que barram o erro antes de ir ao ar', en: 'tests that stop bugs before they go live' }} {...props}>
      {(tl) => {
        // A esteira é a mesma nos três primeiros planos: muda o que existe no meio do caminho.
        const [before, fail, pass] = [tl.since(0), tl.since(1), tl.since(2)]
        const beltOut = span(pass, tl.length(2), tl.length(2) + 0.25)
        const broken = tl.shot === 0 && before > 1.2
        const gate = ease(span(fail, 0.1, 0.6))
        const blocked = fail > 1.7 && pass < 0.5
        const checks = pass > 0.5 ? [pass > 0.9, pass > 1.2] : [fail > 1.2, false]
        const open = ease(span(pass, 1.2, 1.5))
        const color = blocked ? RED : pass > 1.2 ? GREEN : '#fbbf24'
        return (
          <>
            {tl.shot < 3 || beltOut < 1 ? (
              <div className="absolute inset-0" style={{ opacity: tl.shot < 3 ? opening(tl) : 1 - beltOut }}>
                <div className="absolute top-[8.4em] right-[6.7em] left-[1.1em] border-t-[.2em] border-dashed border-white/20" />
                <Server
                  color={broken ? RED : pass > 2 ? GREEN : '#7d9184'}
                  label={broken ? (pt ? 'com erro' : 'broken') : pass > 2 ? (pt ? 'no ar ✓' : 'live ✓') : pt ? 'produção' : 'live site'}
                />
                {tl.shot === 0 && [0, 1, 2].map((i) => <Code key={i} bad x={1.1 + glide(span(before, 0.1 + i * 0.7, 1.2 + i * 0.7)) * 18.6} opacity={1 - span(before, 1.05 + i * 0.7, 1.2 + i * 0.7)} />)}
                {tl.shot === 1 && <Code bad x={1.1 + glide(span(fail, 0.4, 1.1)) * 5.6} shake={blocked ? Math.sin(fail * 60) * 0.25 * (1 - span(fail, 1.7, 2.1)) : 0} />}
                {tl.shot >= 2 && <Code bad={pass < 0.5} x={6.7 + glide(span(pass, 1.3, 2)) * 13} opacity={1 - span(pass, 1.85, 2)} />}
                {tl.shot > 0 && (
                  <div className="absolute top-[4.9em] left-[11em] w-[7.2em]" style={{ opacity: gate, transform: `translateY(${(1 - gate) * -3}em)` }}>
                    <div className="rounded-[.6em] border-[.16em] bg-[#07100a]" style={{ borderColor: color, boxShadow: `0 0 1.4em ${color}44` }}>
                      {['pytest', 'Vitest'].map((name, i) => (
                        <div key={name} className="flex items-center justify-between px-[.7em] py-[.4em] font-mono font-bold">
                          {name}
                          <span style={{ color: checks[i] ? GREEN : blocked && i === 1 ? RED : '#fbbf24' }}>{checks[i] ? '✓' : blocked && i === 1 ? '✗' : '…'}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mx-auto h-[2.8em] w-[.7em] origin-top rounded-b-full" style={{ background: color, transform: `scaleY(${1 - open * 0.85})` }} />
                    <b className="mt-[.4em] block text-center text-[1.15em]" style={{ color, opacity: blocked || pass > 1.2 ? 1 : 0 }}>
                      {blocked ? (pt ? 'barrado' : 'blocked') : pt ? 'liberado' : 'cleared'}
                    </b>
                  </div>
                )}
              </div>
            ) : null}


            <Says tl={tl} shots={SHOTS.slice(0, -1)} />

            <Act tl={tl} at={3}>
              {(s) => {
                const copy = glide(span(s, 0.6, 1.8))
                const checked = s > 2.2
                return (
                  <>
                    <div className="absolute inset-x-[2em] top-[5em] flex items-start justify-between">
                      <Database color={checked ? '#fbbf24' : '#7d9184'} label={checked ? (pt ? 'vira backup' : 'now backup') : pt ? 'MySQL atual' : 'old MySQL'} fill={1} />
                      <div className="relative mt-[3.4em] h-[1em] flex-1">
                        {[0, 1, 2, 3].map((i) => {
                          const p = (s * 0.9 + i / 4) % 1
                          return <i key={i} className="absolute top-0 size-[.7em] rounded-[.15em] bg-(--glow)" style={{ left: `${p * 92}%`, opacity: s > 0.5 && s < 2 ? Math.sin(p * Math.PI) : 0 }} />
                        })}
                        <Pop s={s} at={2.1} className="absolute inset-x-0 -top-[.6em] text-center text-[1.15em] font-bold text-(--glow)">
                          {pt ? '✓ confere' : '✓ verified'}
                        </Pop>
                      </div>
                      <Database color={GREEN} label={pt ? 'MySQL novo' : 'new MySQL'} fill={copy} />
                    </div>
                  </>
                )
              }}
            </Act>

            <Act tl={tl} at={4}>
              {(s) => (
                <div className="flex h-full flex-col justify-center gap-[1em] px-[1.1em] pb-[1em]">
                  <Pop s={s} at={0.2} className="flex items-center gap-[1em]">
                    <b className="font-mono text-[6.5em] leading-[.85] font-extrabold text-(--glow)">0</b>
                    <b className="w-[9em] text-[1.4em] leading-[1.15]">{pt ? 'deploys sem testes verdes' : 'deploys without green tests'}</b>
                  </Pop>
                  <Say text={SHOTS[4]!.say} s={s - 0.4} className="text-[1.7em]" />
                </div>
              )}
            </Act>
          </>
        )
      }}
    </Scene>
  )
}
