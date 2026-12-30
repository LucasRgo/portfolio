import { testimonials } from '@/content/testimonials'
import type { Testimonial } from '@/content/types'
import { useFx } from '@/fx/useFx'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useLocale } from '@/i18n/useLocale'
import { SectionHeading } from './SectionHeading'

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5 text-warn" aria-label={`${rating}/5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} aria-hidden="true" className={i < rating ? '' : 'opacity-30'}>
          ★
        </span>
      ))}
    </span>
  )
}

function Card({ item, index, hidden }: { item: Testimonial; index: number; hidden?: boolean }) {
  const { l, t } = useLocale()
  const fx = useFx()
  const open = () =>
    fx.openMedia(
      testimonials.map((x) => ({ kind: 'image', src: x.image.src, alt: { pt: `Avaliação de ${x.author}`, en: `Review by ${x.author}` } })),
      index,
    )
  return (
    <figure
      aria-hidden={hidden || undefined}
      className="flex w-[min(22rem,80vw)] shrink-0 flex-col gap-3 rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-accent/50"
    >
      <Stars rating={item.rating} />
      {item.quote ? (
        <blockquote className="text-[15px] leading-relaxed text-fg">“{l(item.quote)}”</blockquote>
      ) : (
        <img
          src={item.image.src}
          width={item.image.width}
          height={item.image.height}
          alt=""
          loading="lazy"
          decoding="async"
          className="w-full rounded-lg border border-line opacity-90"
        />
      )}
      <figcaption className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-3">
        <span className="flex flex-col">
          <span className="font-medium text-fg">{item.author}</span>
          <span className="font-mono text-xs text-muted">{l(item.project)}</span>
        </span>
        <button type="button" tabIndex={hidden ? -1 : undefined} onClick={open} className="shrink-0 font-mono text-[11px] text-accent underline-offset-4 hover:underline">
          {t.sections.testimonialsOriginal}
        </button>
      </figcaption>
    </figure>
  )
}

export function Testimonials() {
  const { t } = useLocale()
  const reduced = usePrefersReducedMotion()

  return (
    <section id="testimonials" aria-labelledby="testimonials-title" className="py-20">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeading id="testimonials-title" command="cat reviews/*.txt | sort -r" title={t.sections.testimonials} />
      </div>
      {reduced ? (
        <div className="mx-auto mt-10 flex max-w-6xl gap-4 overflow-x-auto px-5 pb-4">
          {testimonials.map((item, i) => (
            <Card key={item.id} item={item} index={i} />
          ))}
        </div>
      ) : (
        <div className="marquee-pause marquee-mask mt-10 overflow-hidden">
          <div className="marquee gap-4 px-2" style={{ ['--marquee-duration' as string]: '70s' }}>
            {[...testimonials, ...testimonials].map((item, i) => (
              <Card key={`${item.id}-${i}`} item={item} index={i % testimonials.length} hidden={i >= testimonials.length} />
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
