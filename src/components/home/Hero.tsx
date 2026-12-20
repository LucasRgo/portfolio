import { Link } from 'react-router-dom'
import { Terminal } from '@/components/terminal/Terminal'
import { buttonGhost, buttonPrimary } from '@/components/ui/button'
import { ArrowRight, FileDown, Mail } from '@/components/ui/icons'
import { profile } from '@/content/profile'
import { useLocale } from '@/i18n/useLocale'

function Corner({ className }: { className: string }) {
  return <span aria-hidden="true" className={`absolute size-5 border-accent ${className}`} />
}

export function Hero() {
  const { l, t } = useLocale()

  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="bg-grid absolute inset-0 -z-10 opacity-70" />
      <div
        aria-hidden="true"
        className="absolute -top-40 left-1/4 -z-10 h-96 w-[36rem] rounded-full opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(closest-side, var(--accent), transparent)' }}
      />

      <div className="mx-auto grid max-w-6xl items-start gap-10 px-5 pt-8 pb-16 sm:pt-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14 lg:pt-16 lg:pb-16">
        <figure className="relative mx-auto w-full max-w-md lg:sticky lg:top-24 lg:max-w-none">
          <Corner className="-top-2 -left-2 rounded-tl-lg border-t-2 border-l-2" />
          <Corner className="-top-2 -right-2 rounded-tr-lg border-t-2 border-r-2" />
          <Corner className="-bottom-2 -left-2 rounded-bl-lg border-b-2 border-l-2" />
          <Corner className="-right-2 -bottom-2 rounded-br-lg border-r-2 border-b-2" />
          <div className="relative overflow-hidden rounded-2xl border border-line bg-elevated">
            <img
              src={profile.photo.src}
              srcSet={profile.photo.srcSet}
              sizes="(min-width: 1024px) 460px, (min-width: 640px) 448px, 92vw"
              width={profile.photo.width}
              height={profile.photo.height}
              alt={t.hero.photoAlt}
              fetchPriority="high"
              decoding="async"
              className="aspect-[4/3] w-full object-cover object-[50%_18%] saturate-[0.85] sm:aspect-[4/5]"
            />
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-bg/85 to-transparent" />
            <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 px-4 py-3 font-mono text-xs text-fg">
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                {l(profile.location)}
              </span>
              <span className="hidden text-muted sm:inline">{l(profile.timezone)}</span>
            </figcaption>
          </div>
        </figure>

        <div className="flex min-w-0 flex-col">
          <p className="font-mono text-sm text-muted">
            <span className="text-accent">$</span> whoami
          </p>
          <h1 id="hero-title" className="mt-3 text-[2.6rem] leading-[1.05] font-semibold tracking-tight text-fg sm:text-6xl lg:text-7xl">
            {profile.name}
          </h1>
          <p className="mt-4 font-mono text-[15px] text-accent sm:text-lg">
            {l(profile.role)}
            <span className="text-muted"> @ {profile.company}</span>
          </p>
          <p className="mt-6 max-w-2xl text-2xl leading-snug font-medium text-pretty text-fg sm:text-[1.7rem]">{l(profile.positioning)}</p>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted">{l(profile.intro)}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#projects" className={buttonPrimary}>
              {t.hero.ctaProjects}
              <ArrowRight size={16} />
            </a>
            <Link to="/resume" className={buttonGhost}>
              <FileDown size={16} />
              {t.hero.ctaResume}
            </Link>
            <a href="#contact" className={buttonGhost}>
              <Mail size={16} />
              {t.hero.ctaContact}
            </a>
          </div>

          <Terminal className="mt-10" />
        </div>
      </div>
    </section>
  )
}
