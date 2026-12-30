import type { L10n } from '@/content/types'
import { useLocale } from '@/i18n/useLocale'
import { Act, Pop, Say, Says, Scene, type Brand, type SceneProps, type Shot } from './Scene'
import { ease, glide, span } from './useTimeline'

const BRAND: Brand = { name: 'detection', from: '#2a0f45', to: '#0a0413', glow: '#ff6b6b' }

const SHOTS: Shot[] = [
  { say: { pt: 'Para o computador, um vídeo é *só pixel*', en: 'To a computer, video is *just pixels*' }, ms: 2400 },
  { say: { pt: '*Computer vision:* a IA reconhece cada objeto', en: '*Computer vision:* the AI spots each object' }, ms: 3400 },
  { say: { pt: 'Você ajusta o rigor e o *engano some* na hora', en: 'Raise the bar and *false hits vanish* live' }, ms: 3600 },
  { say: { pt: 'A imagem vira *informação, em tempo real.*', en: 'Footage becomes *information, in real time.*' }, ms: 2800 },
]

interface Found {
  label: L10n
  conf: number
  x: number
  y: number
  w: number
  h: number
  /** Encosta a etiqueta na direita da caixa. */
  end?: boolean
}
/** O terceiro é um engano: o hidrante lido como pessoa, com confiança baixa. */
const FOUND: Found[] = [
  { label: { pt: 'pessoa', en: 'person' }, conf: 0.91, x: 22, y: 76, w: 34, h: 72 },
  { label: { pt: 'pessoa', en: 'person' }, conf: 0.87, x: 222, y: 80, w: 32, h: 68, end: true },
  { label: { pt: 'pessoa', en: 'person' }, conf: 0.31, x: 76, y: 118, w: 22, h: 31 },
  { label: { pt: 'bicicleta', en: 'bicycle' }, conf: 0.78, x: 143, y: 110, w: 59, h: 38 },
]

/** O quadro em blocos, antes de a IA passar: cores fixas próximas das da rua. */
const CELL = 15
const MOSAIC = Array.from({ length: 18 * 12 }, (_, i) => {
  const [cx, cy] = [(i % 18) * CELL, Math.floor(i / 18) * CELL]
  const inside = FOUND.some((f) => cx + 8 > f.x && cx + 8 < f.x + f.w && cy + 8 > f.y && cy + 8 < f.y + f.h)
  const n = (i * 7919) % 14
  return { cx, cy, fill: inside ? `hsl(${28 + n * 3} 45% ${48 + n}%)` : cy >= 150 ? `hsl(268 14% ${24 + n}%)` : `hsl(${262 + n} 38% ${15 + n}%)` }
})

function Walker({ x, s, shirt, legs, flip = 1 }: { x: number; s: number; shirt: string; legs: string; flip?: number }) {
  const a = Math.sin(s * 6) * 20 * flip
  return (
    <g transform={`translate(${x} 82)`} strokeLinecap="round">
      <g stroke={legs} strokeWidth="6">
        <path d="M0 38V61" transform={`rotate(${a} 0 36)`} />
        <path d="M0 38V61" transform={`rotate(${-a} 0 36)`} />
      </g>
      <path d="M0 17V35" stroke={shirt} strokeWidth="13" />
      <path d="M0 16V34" stroke={shirt} strokeWidth="4.5" transform={`rotate(${a * 1.2} 0 16)`} style={{ filter: 'brightness(.8)' }} />
      <circle cy="4" r="6.5" fill="#e8b48f" />
      <path d="M-6.5 3a6.5 6.5 0 0 1 13 0z" fill="#3b2418" />
    </g>
  )
}

function Street({ s }: { s: number }) {
  return (
    <>
      <rect width="270" height="186" fill="#1c0f33" />
      {[0, 46, 96, 150, 206, 246].map((x, i) => (
        <g key={x}>
          <rect x={x} y={26 + ((i * 17) % 34)} width="42" height="124" fill={i % 2 ? '#2f1d50' : '#38245e'} />
          {[0, 1, 2, 3].map((k) => (
            <rect key={k} x={x + 7 + (k % 2) * 17} y={72 + Math.floor(k / 2) * 22} width="10" height="12" fill={(i + k) % 3 ? '#4a3278' : '#f6c667'} opacity=".7" />
          ))}
        </g>
      ))}
      <rect y="148" width="270" height="40" fill="#3a3445" />
      <path d="M0 167H270" stroke="#c9c2d6" strokeWidth="2" strokeDasharray="16 12" strokeDashoffset={s * 8} opacity=".5" />
      {/* hidrante */}
      <path d="M82 148v-18a5 6 0 0 1 10 0v18zM78 134h18" fill="#d94f3d" stroke="#d94f3d" strokeWidth="4" strokeLinecap="round" />
      {/* bicicleta */}
      <g fill="none" stroke="#7fd4ff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        {[158, 190].map((x) => (
          <g key={x} transform={`rotate(${s * 160} ${x} 137)`}>
            <circle cx={x} cy="137" r="9.5" />
            <path d={`M${x - 9} 137h18M${x} 128v18`} strokeWidth="1" />
          </g>
        ))}
        <path d="M158 137l9-15h17l6 15M167 122l7 15 10-15M165 118h7M184 122l-2-7h6" />
      </g>
      <Walker x={39} s={s} shirt="#3ec8a8" legs="#2a3f77" />
      <Walker x={238} s={s} shirt="#f2a13c" legs="#4b3a6b" flip={-1} />
    </>
  )
}

export function DetectionScene(props: SceneProps) {
  const { l, locale } = useLocale()
  const pt = locale === 'pt'
  return (
    <Scene brand={BRAND} shots={SHOTS} label={{ pt: 'uma IA que reconhece objetos em vídeo', en: 'an AI that recognizes objects on video' }} {...props}>
      {(tl) => {
        // A câmera é uma tomada só: os planos passam por cima dela.
        const s = tl.since(0)
        const scan = glide(span(tl.since(1), 0.2, 1.7)) * 290
        const tune = tl.since(2)
        const min = 0.2 + 0.4 * glide(span(tune, 0.9, 1.9))
        const last = ease(span(tl.since(3), 0, 0.5)) * (1 - span(tl.since(3), tl.length(3), tl.length(3) + 0.5))
        const seen = (f: Found) => scan > f.x + f.w && f.conf >= min
        return (
          <>
            <svg viewBox="0 0 270 186" className="absolute inset-x-0 -top-[1.9em] w-full" style={{ transform: `scale(${1 + last * 0.08})` }}>
              <Street s={s} />
              {MOSAIC.map((c) => c.cx + CELL > scan && <rect key={`${c.cx}-${c.cy}`} x={c.cx} y={c.cy} width={CELL + 0.3} height={CELL + 0.3} fill={c.fill} />)}
              {scan > 0 && scan < 285 && <rect x={scan - 2} width="4" height="186" fill={BRAND.glow} />}
              {FOUND.map((f) => {
                if (!seen(f)) return null
                const text = `${l(f.label)} ${Math.round(f.conf * 100)}%`
                const w = text.length * 5.7 + 6
                const color = f.conf < 0.5 ? '#fbbf24' : BRAND.glow
                return (
                  <g key={`${f.x}`}>
                    <rect x={f.x} y={f.y} width={f.w} height={f.h} fill="none" stroke={color} strokeWidth="2.2" />
                    <g transform={`translate(${f.end ? f.x + f.w - w + 1 : f.x - 1} ${f.y - 13})`}>
                      <rect width={w} height="13" fill={color} />
                      <text x="3" y="10" fontSize="10" fontWeight="700" fill="#1a0610">
                        {text}
                      </text>
                    </g>
                  </g>
                )
              })}
            </svg>
            <div className="absolute inset-x-0 -top-[2.7em] h-[7.4em] bg-gradient-to-b from-[#12071f] from-82% to-transparent" />
            <div className="absolute inset-0 -top-[2.7em] bg-[#12071f]" style={{ opacity: last * 0.82 }} />

            <Says tl={tl} shots={SHOTS.slice(0, -1)} className="px-[.65em] text-[1.6em]" />

            <Act tl={tl} at={1}>
              {(k) => (
                <Pop s={k} at={0.6} className="absolute bottom-[.3em] left-[1.1em] rounded-[.5em] bg-[#12071f]/95 px-[.8em] py-[.35em] font-mono font-bold">
                  {pt ? 'modelo ONNX' : 'ONNX model'}
                </Pop>
              )}
            </Act>

            <Act tl={tl} at={2}>
              {(k) => (
                <>
                  <Pop s={k} at={0.3} className="absolute inset-x-[1.1em] bottom-[.3em] flex items-center gap-[.8em] rounded-[.6em] bg-[#12071f]/95 px-[.8em] py-[.35em] font-semibold">
                    {pt ? 'confiança mínima' : 'minimum confidence'}
                    <span className="relative h-[.35em] flex-1 rounded-full bg-white/25">
                      <i className="absolute inset-y-0 left-0 rounded-full bg-(--glow)" style={{ width: `${min * 100}%` }} />
                      <i className="absolute top-1/2 size-[1.2em] -translate-1/2 rounded-full bg-white" style={{ left: `${min * 100}%` }} />
                    </span>
                    <b className="w-[2.4em] text-right font-mono">{Math.round(min * 100)}%</b>
                  </Pop>
                </>
              )}
            </Act>
            <Act tl={tl} at={3}>
              {(k) => (
                <div className="flex h-full flex-col justify-center gap-[1.2em] px-[1.1em] pb-[1.4em]">
                  <Say text={SHOTS[3]!.say} s={k} className="text-[1.9em]" />
                  <div className="flex gap-[.8em]">
                    {[
                      { n: 2, name: pt ? 'pessoas' : 'people' },
                      { n: 1, name: pt ? 'bicicleta' : 'bicycle' },
                    ].map((c, i) => (
                      <Pop key={c.name} s={k} at={0.8 + i * 0.25} className="flex items-center gap-[.5em] rounded-[.6em] border-[.16em] border-(--glow) bg-black/40 px-[.8em] py-[.4em]">
                        <b className="font-mono text-[2.6em] leading-none text-(--glow)">{c.n}</b>
                        <span className="text-[1.2em] font-semibold">{c.name}</span>
                      </Pop>
                    ))}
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
