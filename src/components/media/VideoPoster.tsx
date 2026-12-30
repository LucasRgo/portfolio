import { Play } from '@/components/ui/icons'
import type { Media } from '@/content/types'
import { useFx } from '@/fx/useFx'
import { format } from '@/i18n/ui'
import { useLocale } from '@/i18n/useLocale'

type YouTube = Extract<Media, { kind: 'youtube' }>

/** Poster do vídeo com botão de play: abre o player no visualizador global. */
export function VideoPoster({ media, name, className = '', sizes = '(min-width: 1024px) 50vw, 100vw' }: { media: YouTube; name: string; className?: string; sizes?: string }) {
  const { l, t } = useLocale()
  const fx = useFx()
  const small = media.poster.replace(/\.webp$/, '-640.webp')

  return (
    <button
      type="button"
      onClick={() => fx.openMedia([{ kind: 'youtube', id: media.id, start: media.start, alt: media.alt }])}
      aria-label={format(t.project.playVideo, { name })}
      className={`group/video relative block aspect-video w-full overflow-hidden rounded-xl border border-line bg-bg ${className}`}
    >
      <img
        src={media.poster}
        srcSet={`${small} 640w, ${media.poster} 1280w`}
        sizes={sizes}
        alt={l(media.alt)}
        loading="lazy"
        decoding="async"
        className="size-full object-cover transition-transform duration-700 ease-out group-hover/video:scale-105"
      />
      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-bg/80 via-bg/10 to-transparent" />
      <span aria-hidden="true" className="scanlines absolute inset-0 opacity-0 transition-opacity group-hover/video:opacity-60" />
      <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
        <span className="relative grid size-16 place-items-center rounded-full bg-accent text-accent-fg shadow-[0_0_40px_-4px_var(--accent)] transition-transform duration-300 group-hover/video:scale-110">
          <span className="absolute inset-0 animate-ping rounded-full bg-accent/40 [animation-duration:2.2s]" />
          <Play size={26} className="relative translate-x-0.5" />
        </span>
      </span>
      <span aria-hidden="true" className="absolute bottom-3 left-3 rounded bg-bg/80 px-2 py-0.5 font-mono text-xs text-fg">
        ▶ play {name.toLowerCase().replace(/\s+/g, '')}
      </span>
    </button>
  )
}
