import { certs } from './certs'
import { freelance } from './freelance'
import { projects } from './projects'
import { testimonials } from './testimonials'
import type { L10n, Media } from './types'

/** Item que o visualizador global (lightbox) sabe abrir. */
export type MediaItem = { kind: 'image'; src: string; alt: L10n } | { kind: 'youtube'; id: string; start?: number; alt: L10n }

function entryMedia(slug: string): { name: L10n; media?: Media } | undefined {
  return [...projects, ...freelance].find((p) => p.slug === slug)
}

export function videoFor(slug: string): MediaItem[] | undefined {
  const media = entryMedia(slug)?.media
  if (media?.kind !== 'youtube') return undefined
  return [{ kind: 'youtube', id: media.id, start: media.start, alt: media.alt }]
}

export function galleryFor(slug: string): MediaItem[] | undefined {
  if (slug === 'certs') {
    return certs.map((c) => ({ kind: 'image', src: c.image, alt: { pt: `Certificado ${c.name}`, en: `${c.name} certificate` } }))
  }
  if (slug === 'reviews' || slug === 'testimonials') {
    return testimonials.map((t) => ({
      kind: 'image',
      src: t.image.src,
      alt: { pt: `Avaliação de ${t.author}`, en: `Review by ${t.author}` },
    }))
  }
  const media = entryMedia(slug)?.media
  if (media?.kind === 'gallery') return media.images.map((img) => ({ kind: 'image', ...img }))
  if (media?.kind === 'image') return [{ kind: 'image', src: media.src, alt: media.alt }]
  return undefined
}

export const PLAYABLE = [...projects, ...freelance].filter((p) => p.media?.kind === 'youtube').map((p) => p.slug)
export const GALLERIES = [
  ...[...projects, ...freelance].filter((p) => p.media?.kind === 'gallery' || p.media?.kind === 'image').map((p) => p.slug),
  'certs',
  'reviews',
]
