import { Illustration } from '@/components/illustrations/Illustration'
import { Slideshow } from '@/components/media/Slideshow'
import { VideoPoster } from '@/components/media/VideoPoster'
import type { Project } from '@/content/types'
import { useLocale } from '@/i18n/useLocale'

/**
 * O "rosto" visual de um projeto: vídeo, galeria ou ilustração animada.
 * `prefer` decide quem ganha quando há mais de um (card usa a mídia real primeiro). `active` diz à
 * cena que ela está de frente.
 */
export function ProjectVisual({ project, prefer = 'media', thumbs = false, active }: { project: Project; prefer?: 'media' | 'illustration'; thumbs?: boolean; active?: boolean }) {
  const { l } = useLocale()
  const name = l(project.name)
  const media = project.media
  const illustration = project.illustration

  if (prefer === 'illustration' && illustration) return <Illustration id={illustration} active={active} />
  if (media?.kind === 'youtube') return <VideoPoster media={media} name={name} />
  if (media?.kind === 'gallery') return <Slideshow images={media.images} name={name} thumbs={thumbs} />
  if (media?.kind === 'image') return <img src={media.src} alt={l(media.alt)} loading="lazy" className="aspect-video w-full rounded-xl border border-line object-cover" />
  if (illustration) return <Illustration id={illustration} active={active} />
  return null
}
