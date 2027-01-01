import { caseHref } from '@/content/slugs'
import { Link } from 'react-router-dom'
import { RevealGroup, RevealItem } from '@/components/motion/Reveal'
import { buttonPrimary } from '@/components/ui/button'
import { channel, channelScenes } from '@/content/story'
import { useLocale } from '@/i18n/useLocale'
import { SectionHeading } from './SectionHeading'

/** O canal: cada cena explica um problema que aparece no trabalho real, e aponta para o case. */
export function SommelierSection() {
  const { l, t } = useLocale()
  return (
    <section id="sommelier" aria-labelledby="sommelier-title" className="mx-auto max-w-6xl px-5 py-20">
      <SectionHeading id="sommelier-title" command="open sommelier/" title={t.sections.sommelier} lead={t.sections.sommelierLead} />
      <RevealGroup as="ul" className="mt-10 grid gap-x-6 gap-y-10 md:grid-cols-3">
        {channelScenes.map((scene) => (
          <RevealItem as="li" key={scene.slug}>
            <img src={scene.image} alt={l(scene.alt)} width={760} height={428} loading="lazy" className="w-full rounded-xl border border-line" />
            <p className="mt-4 text-lg leading-snug font-semibold text-fg">{l(scene.problem)}</p>
            <Link to={caseHref(scene.slug)} className="mt-2 inline-block text-sm text-accent underline-offset-4 hover:underline">
              {l(scene.work)} →
            </Link>
          </RevealItem>
        ))}
      </RevealGroup>
      <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-5">
        <img src="/img/sommelier/assinatura.svg" alt="Sommelier" width={3132} height={956} loading="lazy" className="h-14 w-auto" />
        <a href={l(channel.site)} target="_blank" rel="noreferrer" className={buttonPrimary}>
          {t.sections.sommelierCta}
        </a>
        <span className="text-sm text-muted">{t.sections.sommelierDate}</span>
      </div>
    </section>
  )
}
