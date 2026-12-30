import { RevealGroup, RevealItem } from '@/components/motion/Reveal'
import { Tilt } from '@/components/motion/Tilt'
import { certs } from '@/content/certs'
import { useFx } from '@/fx/useFx'
import { useLocale } from '@/i18n/useLocale'
import { SectionHeading } from './SectionHeading'

export function Certs() {
  const { l, t } = useLocale()
  const fx = useFx()
  const items = certs.map((c) => ({ kind: 'image' as const, src: c.image, alt: { pt: `Certificado ${c.name}`, en: `${c.name} certificate` } }))

  return (
    <section id="certs" aria-labelledby="certs-title" className="mx-auto max-w-6xl px-5 py-20">
      <SectionHeading id="certs-title" command="ls ~/certs" title={t.sections.certs} />
      <RevealGroup as="ul" className="mt-10 grid gap-6 sm:grid-cols-3">
        {certs.map((cert, i) => (
          <RevealItem as="li" key={cert.id}>
            <Tilt>
              <button
                type="button"
                onClick={() => fx.openMedia(items, i)}
                className="group block w-full overflow-hidden rounded-2xl border border-line bg-surface text-left transition-colors hover:border-accent/60"
              >
                <span className="relative block overflow-hidden">
                  <img src={cert.image} alt={l(items[i]!.alt)} loading="lazy" className="aspect-[800/618] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-tr from-transparent via-fg/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                </span>
                <span className="flex items-baseline justify-between gap-3 p-4">
                  <span className="font-mono text-lg font-semibold text-accent">{cert.name}</span>
                  <span className="text-right text-xs text-muted">
                    {cert.issuer} · {l(cert.topic)}
                  </span>
                </span>
              </button>
            </Tilt>
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  )
}
