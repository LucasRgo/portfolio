import { useRef, useState, type ReactNode } from 'react'
import { useFx } from '@/fx/useFx'
import { useLocale } from '@/i18n/useLocale'
import { profile } from '@/content/profile'
import { AsciiPhoto, photoPositionCss } from './AsciiPhoto'
import { MeltPhoto } from './MeltPhoto'

interface Props {
  /** false: só o ASCII. true: a foto aparece (o ASCII volta no hover ou no botão). */
  revealed: boolean
  sizes: string
  className?: string
  /** Legenda por cima da foto, no rodapé. */
  caption?: ReactNode
  /** A beirada da foto se desfaz em código, sem moldura. */
  melt?: boolean
  /** Com `melt`: a foto está à vista e pode se mexer. */
  awake?: boolean
}

/** Retrato que nasce em ASCII e revela a mesma foto, no mesmo enquadramento. */
export function Portrait({ revealed, sizes, className = '', caption, melt = false, awake = true }: Props) {
  const { t } = useLocale()
  const fx = useFx()
  const [override, setOverride] = useState<boolean | null>(null)
  const [over, setOver] = useState(false)
  const image = useRef<HTMLImageElement>(null)
  const ascii = override ?? !revealed

  const toggle = () => {
    setOverride(!ascii)
    if (!ascii) fx.unlock('ascii')
  }

  return (
    <figure
      className={`group/photo relative isolate ${melt ? '' : 'overflow-hidden border border-line bg-bg'} ${className}`}
      onPointerMove={(e) => {
        // Só conta quem moveu o mouse até a foto: ela pode chegar debaixo de um ponteiro parado.
        if (e.pointerType !== 'mouse' || ascii || over || !(e.movementX || e.movementY)) return
        setOver(true)
        fx.unlock('ascii')
      }}
      onPointerLeave={() => setOver(false)}
    >
      <img
        ref={image}
        src={profile.photo.src}
        srcSet={profile.photo.srcSet}
        sizes={sizes}
        width={profile.photo.width}
        height={profile.photo.height}
        alt={t.hero.photoAlt}
        fetchPriority={melt ? 'low' : 'high'}
        loading={melt ? 'lazy' : undefined}
        decoding="async"
        style={{ objectPosition: photoPositionCss }}
        className={`absolute inset-0 size-full object-cover saturate-[0.85] transition-[opacity,filter] duration-700 ${melt ? 'opacity-0' : ascii ? 'opacity-0 blur-sm' : 'opacity-100'}`}
      />
      {melt ? (
        <MeltPhoto image={image} ascii={ascii || over} awake={awake} />
      ) : (
        <div
          className={`absolute inset-0 bg-bg transition-opacity duration-500 ${ascii ? 'opacity-100' : 'opacity-0 group-hover/photo:opacity-100'}`}
        >
          <AsciiPhoto />
          <div aria-hidden="true" className="scanlines absolute inset-0" />
        </div>
      )}
      {caption}
      <button
        type="button"
        aria-pressed={ascii}
        onClick={(e) => {
          e.stopPropagation()
          toggle()
        }}
        className="absolute right-2 bottom-2 z-10 rounded border border-line bg-bg/80 px-1.5 py-0.5 font-mono text-[10px] text-muted hover:border-accent/60 hover:text-accent"
      >
        <span className="sr-only">{t.hero.asciiToggle}</span>
        <span aria-hidden="true">{ascii ? 'img' : 'ascii'}</span>
      </button>
    </figure>
  )
}
