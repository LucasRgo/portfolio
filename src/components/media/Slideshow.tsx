import { AnimatePresence, m } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import type { L10n } from '@/content/types'
import { useFx } from '@/fx/useFx'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { format } from '@/i18n/ui'
import { useLocale } from '@/i18n/useLocale'

interface Props {
  images: Array<{ src: string; alt: L10n }>
  name: string
  /** Mostra as miniaturas embaixo (página do case). */
  thumbs?: boolean
  className?: string
}

/** Fotos trocando sozinhas (pausa no hover); clique abre o visualizador. */
export function Slideshow({ images, name, thumbs = false, className = '' }: Props) {
  const { l, t } = useLocale()
  const fx = useFx()
  const reduced = usePrefersReducedMotion()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const small = (src: string) => src.replace(/\.webp$/, '-640.webp')
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (reduced || paused || images.length < 2) return
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % images.length), 3200)
    return () => window.clearInterval(timer)
  }, [images.length, paused, reduced])

  // Pré-carrega a próxima foto para a troca não mostrar o fundo vazio.
  useEffect(() => {
    const next = images[(index + 1) % images.length]
    if (!next || typeof Image === 'undefined') return
    // Um segundo depois, para não disputar a rede com a foto que está na tela.
    const timer = window.setTimeout(() => {
      const img = new Image()
      if (thumbs) {
        img.sizes = '(min-width: 901px) 46vw, 45vw'
        img.srcset = `${small(next.src)} 640w, ${next.src} 1280w`
      }
      img.src = thumbs ? next.src : small(next.src)
    }, 1500)
    return () => window.clearTimeout(timer)
  }, [index, images, thumbs])

  const current = images[index]!
  const open = () => fx.openMedia(images.map((img) => ({ kind: 'image', ...img })), index)

  return (
    <div ref={ref} className={`flex flex-col gap-2 ${className}`} onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
      <button
        type="button"
        onClick={open}
        aria-label={format(t.project.openGallery, { name })}
        className="group/slides relative block aspect-video w-full overflow-hidden rounded-xl border border-line bg-bg"
      >
        <AnimatePresence initial={false}>
          <m.img
            key={current.src}
            src={thumbs ? current.src : small(current.src)}
            srcSet={thumbs ? `${small(current.src)} 640w, ${current.src} 1280w` : undefined}
            sizes={thumbs ? '(min-width: 901px) 46vw, 45vw' : undefined}
            alt={l(current.alt)}
            loading={index === 0 ? 'lazy' : 'eager'}
            decoding="async"
            className="absolute inset-0 size-full object-cover"
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          />
        </AnimatePresence>
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-bg/70 to-transparent" />
        <span aria-hidden="true" className="absolute bottom-3 left-3 flex gap-1">
          {images.map((img, i) => (
            <span key={img.src} className={`h-1 rounded-full transition-all duration-300 ${i === index ? 'w-6 bg-accent' : 'w-1.5 bg-fg/40'}`} />
          ))}
        </span>
        <span aria-hidden="true" className="absolute right-3 bottom-3 rounded bg-bg/80 px-2 py-0.5 font-mono text-xs text-fg opacity-0 transition-opacity group-hover/slides:opacity-100">
          gallery ↗
        </span>
      </button>
      {thumbs && (
        <div className="grid grid-cols-5 gap-2">
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={l(img.alt)}
              aria-pressed={i === index}
              className={`overflow-hidden rounded-md border transition ${i === index ? 'border-accent ring-1 ring-accent' : 'border-line opacity-60 hover:opacity-100'}`}
            >
              <img src={small(img.src)} alt="" loading="lazy" className="aspect-video w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
