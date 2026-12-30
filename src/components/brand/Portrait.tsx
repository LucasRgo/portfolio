import { useState, type ReactNode } from 'react'
import { useFx } from '@/fx/useFx'
import { useLocale } from '@/i18n/useLocale'
import { profile } from '@/content/profile'
import { AsciiPhoto, photoPositionCss } from './AsciiPhoto'

interface Props {
  /** false: só o ASCII. true: a foto aparece (o ASCII volta no hover ou no botão). */
  revealed: boolean
  sizes: string
  className?: string
  /** Legenda por cima da foto, no rodapé. */
  caption?: ReactNode
}

/** Retrato que nasce em ASCII e revela a mesma foto, no mesmo enquadramento. */
export function Portrait({ revealed, sizes, className = '', caption }: Props) {
  const { t } = useLocale()
  const fx = useFx()
  const [override, setOverride] = useState<boolean | null>(null)
  const ascii = override ?? !revealed

  const toggle = () => {
    setOverride(!ascii)
    if (!ascii) fx.unlock('ascii')
  }

  return (
    <figure
      className={`group/photo relative isolate overflow-hidden border border-line bg-bg ${className}`}
      onPointerEnter={(e) => e.pointerType === 'mouse' && !ascii && fx.unlock('ascii')}
    >
      <img
        src={profile.photo.src}
        srcSet={profile.photo.srcSet}
        sizes={sizes}
        width={profile.photo.width}
        height={profile.photo.height}
        alt={t.hero.photoAlt}
        fetchPriority="high"
        decoding="async"
        style={{ objectPosition: photoPositionCss }}
        className={`absolute inset-0 size-full object-cover saturate-[0.85] transition-[opacity,filter] duration-700 ${ascii ? 'opacity-0 blur-sm' : 'opacity-100'}`}
      />
      <div
        className={`absolute inset-0 bg-bg transition-opacity duration-500 ${ascii ? 'opacity-100' : 'opacity-0 group-hover/photo:opacity-100'}`}
      >
        <AsciiPhoto />
        <div aria-hidden="true" className="scanlines absolute inset-0" />
      </div>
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
