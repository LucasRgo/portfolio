import { VideoPoster } from '@/components/media/VideoPoster'
import { RevealGroup, RevealItem } from '@/components/motion/Reveal'
import { useSpotlight } from '@/components/motion/useSpotlight'
import { StackList } from '@/components/projects/ProjectCard'
import { ArrowUpRight } from '@/components/ui/icons'
import { freelance } from '@/content/freelance'
import { useLocale } from '@/i18n/useLocale'
import { SectionHeading } from './SectionHeading'

export function FreelanceSection() {
  const { l, t } = useLocale()
  const spotlight = useSpotlight<HTMLElement>()

  return (
    <section id="freelance" aria-labelledby="freelance-title" className="mx-auto max-w-6xl px-5 py-20">
      <SectionHeading id="freelance-title" command="ls freelance/" title={t.sections.freelance} lead={t.sections.freelanceLead} />
      <RevealGroup className="mt-10 grid gap-5 sm:grid-cols-2">
        {freelance.map((item) => {
          const name = l(item.name)
          return (
            <RevealItem key={item.slug}>
              <article
                onPointerMove={spotlight}
                className="spotlight group flex h-full flex-col gap-4 rounded-2xl border border-line bg-surface p-3 transition-colors hover:border-accent/50"
              >
                {item.media?.kind === 'youtube' && <VideoPoster media={item.media} name={name} sizes="(min-width: 640px) 50vw, 100vw" />}
                {item.media?.kind === 'image' && (
                  <a href={item.href} target="_blank" rel="noopener noreferrer" className="group/img relative block aspect-video overflow-hidden rounded-xl border border-line">
                    <img
                      src={item.media.src}
                      srcSet={`${item.media.src.replace(/\.webp$/, '-640.webp')} 640w, ${item.media.src} 1280w`}
                      sizes="(min-width: 640px) 50vw, 100vw"
                      alt={l(item.media.alt)}
                      loading="lazy"
                      className="size-full object-cover transition-transform duration-700 group-hover/img:scale-105"
                    />
                    {item.metric && (
                      <span className="absolute top-3 left-3 rounded-lg bg-accent px-3 py-1.5 font-mono text-lg font-bold text-accent-fg shadow-[0_0_30px_-4px_var(--accent)]">
                        {l(item.metric)}
                      </span>
                    )}
                  </a>
                )}
                <div className="flex flex-1 flex-col gap-3 px-3 pb-3">
                  <h3 className="flex items-center justify-between gap-3 text-xl font-semibold text-fg">
                    {name}
                    {item.href && (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-xs font-normal text-accent hover:underline"
                      >
                        {t.project.visit}
                        <ArrowUpRight size={13} />
                      </a>
                    )}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted">{l(item.summary)}</p>
                  <StackList stack={item.stack} className="mt-auto" />
                </div>
              </article>
            </RevealItem>
          )
        })}
      </RevealGroup>
    </section>
  )
}
