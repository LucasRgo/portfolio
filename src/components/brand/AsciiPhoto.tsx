import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { photoAscii } from '@/content/ascii'
import { profile } from '@/content/profile'

/** Mesmo enquadramento do `object-position` da foto, em frações (x, y). */
export const PHOTO_POSITION = [0.5, 0.18] as const
export const photoPositionCss = `${PHOTO_POSITION[0] * 100}% ${PHOTO_POSITION[1] * 100}%`

/**
 * A foto em ASCII, recortada exatamente como a <img> com object-cover: mede a caixa, calcula o
 * retângulo que a foto ocuparia e estica o <pre> até ele. Assim cada caractere cai sobre o pixel
 * que ele representa e a troca ASCII/foto não muda o enquadramento.
 */
export function AsciiPhoto({ className = '' }: { className?: string }) {
  const box = useRef<HTMLDivElement>(null)
  const pre = useRef<HTMLPreElement>(null)
  const [style, setStyle] = useState<CSSProperties>({ visibility: 'hidden' })

  useLayoutEffect(() => {
    const el = box.current
    const text = pre.current
    if (!el || !text) return
    const fit = () => {
      const W = el.clientWidth
      const H = el.clientHeight
      const pw = text.offsetWidth
      const ph = text.offsetHeight
      if (!W || !H || !pw || !ph) return
      const { width: iw, height: ih } = profile.photo
      const scale = Math.max(W / iw, H / ih)
      const rw = iw * scale
      const rh = ih * scale
      const left = (W - rw) * PHOTO_POSITION[0]
      const top = (H - rh) * PHOTO_POSITION[1]
      setStyle({ transform: `translate(${left}px, ${top}px) scale(${rw / pw}, ${rh / ph})` })
    }
    fit()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(fit)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={box} aria-hidden="true" className={`absolute inset-0 overflow-hidden ${className}`}>
      <pre
        ref={pre}
        className="print-down absolute top-0 left-0 origin-top-left bg-clip-text font-mono text-[10px] leading-[10px] font-bold whitespace-pre text-transparent [filter:brightness(1.35)_saturate(1.25)]"
        // cada caractere pinta com a cor do pixel da própria foto que ele representa
        style={{ ...style, backgroundImage: `url(${profile.photo.src})`, backgroundSize: '100% 100%' }}
      >
        {photoAscii.join('\n')}
      </pre>
    </div>
  )
}
