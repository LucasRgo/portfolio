import { AnimatePresence, m } from 'framer-motion'
import { useCallback, useEffect, useRef } from 'react'
import { ArrowRight, Close } from '@/components/ui/icons'
import type { MediaItem } from '@/content/media'
import { useLocale } from '@/i18n/useLocale'
import { useModal } from './useModal'

interface Props {
  items: MediaItem[]
  index: number
  onIndex: (index: number) => void
  onClose: () => void
}

function youtubeSrc(id: string, start?: number) {
  const params = new URLSearchParams({ autoplay: '1', rel: '0', modestbranding: '1' })
  if (start) params.set('start', String(start))
  return `https://www.youtube-nocookie.com/embed/${id}?${params}`
}

export function MediaViewer({ items, index, onIndex, onClose }: Props) {
  const { l, t } = useLocale()
  const open = items.length > 0
  const item = items[index]
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDivElement>(null)
  useModal(dialog, open)

  const step = useCallback((delta: number) => onIndex((index + delta + items.length) % items.length), [index, items.length, onIndex])

  useEffect(() => {
    if (open) closeRef.current?.focus()
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight' && items.length > 1) step(1)
      else if (e.key === 'ArrowLeft' && items.length > 1) step(-1)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, items.length, onClose, step])

  return (
    <AnimatePresence>
      {open && item && (
        <m.div
          ref={dialog}
          role="dialog"
          aria-modal="true"
          aria-label={t.fx.lightbox}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-bg/85 p-4 backdrop-blur-md sm:p-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose()
          }}
        >
          <div className="absolute top-3 right-3 flex items-center gap-3 font-mono text-xs text-muted">
            {items.length > 1 && (
              <span>
                {index + 1}/{items.length}
              </span>
            )}
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label={t.fx.closeMedia}
              className="rounded-md border border-line bg-surface p-2 text-fg hover:border-accent/60 hover:text-accent"
            >
              <Close size={18} />
            </button>
          </div>

          <m.figure
            key={index}
            className="relative flex max-h-full w-full max-w-5xl flex-col items-center gap-3"
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          >
            {item.kind === 'youtube' ? (
              <div className="aspect-video w-full overflow-hidden rounded-xl border border-line bg-black shadow-2xl">
                <iframe
                  src={youtubeSrc(item.id, item.start)}
                  title={l(item.alt)}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  className="size-full"
                />
              </div>
            ) : (
              <img
                src={item.src}
                alt={l(item.alt)}
                className="max-h-[78vh] w-auto max-w-full rounded-xl border border-line bg-surface object-contain shadow-2xl"
              />
            )}
            <figcaption className="font-mono text-xs text-muted">{l(item.alt)}</figcaption>
          </m.figure>

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label={t.fx.prevMedia}
                className="absolute bottom-6 left-6 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2 rounded-full border border-line bg-surface/90 p-3 text-fg hover:border-accent/60 hover:text-accent sm:left-4"
              >
                <ArrowRight size={18} className="rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label={t.fx.nextMedia}
                className="absolute right-6 bottom-6 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2 rounded-full border border-line bg-surface/90 p-3 text-fg hover:border-accent/60 hover:text-accent sm:right-4"
              >
                <ArrowRight size={18} />
              </button>
            </>
          )}
        </m.div>
      )}
    </AnimatePresence>
  )
}
