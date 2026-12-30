import { useState } from 'react'
import { Reveal } from '@/components/motion/Reveal'
import { ScrambleText } from '@/components/motion/ScrambleText'
import { useSpotlight } from '@/components/motion/useSpotlight'
import { TerminalFace } from '@/components/brand/TerminalFace'
import { buttonGhost, buttonPrimary } from '@/components/ui/button'
import { ArrowUpRight, Mail } from '@/components/ui/icons'
import { contact, whatsappUrl } from '@/content/contact'
import { useFx } from '@/fx/useFx'
import { useLocale } from '@/i18n/useLocale'

export function ContactSection() {
  const { l, t } = useLocale()
  const fx = useFx()
  const spotlight = useSpotlight<HTMLDivElement>()
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(contact.email)
    } catch {
      // Sem permissão de clipboard: o mailto continua ao lado.
    }
    setCopied(true)
    fx.unlock('contact')
    window.setTimeout(() => setCopied(false), 1800)
  }

  const socials = [
    { label: 'LinkedIn', href: contact.linkedin.href, handle: contact.linkedin.handle },
    { label: 'GitHub', href: contact.github.href, handle: contact.github.handle },
    { label: 'Instagram', href: contact.instagram.href, handle: contact.instagram.handle },
  ]

  return (
    <section id="contact" aria-labelledby="contact-title" className="mx-auto max-w-6xl px-5 py-24">
      <Reveal>
        <div onPointerMove={spotlight} className="spotlight relative overflow-hidden rounded-3xl border border-line bg-surface p-8 sm:p-14">
          <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0 opacity-60" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-full opacity-30 blur-3xl"
            style={{ background: 'radial-gradient(closest-side, var(--accent), transparent)' }}
          />
          <div className="relative grid items-center gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <div>
              <p className="font-mono text-sm text-muted">
                <span className="text-accent">$</span> ssh lucas@goveia
              </p>
              <h2 id="contact-title" className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">
                <ScrambleText text={t.sections.contact} />
              </h2>
              <p className="mt-4 max-w-xl text-lg text-muted">{t.sections.contactLead}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={whatsappUrl(l(contact.whatsapp.message))} target="_blank" rel="noopener noreferrer" onClick={() => fx.unlock('contact')} className={buttonPrimary}>
                  WhatsApp
                  <ArrowUpRight size={16} />
                </a>
                <a href={`mailto:${contact.email}`} target="_blank" rel="noopener noreferrer" className={buttonGhost}>
                  <Mail size={16} />
                  {contact.email}
                </a>
                <button type="button" onClick={copy} className={buttonGhost} aria-live="polite">
                  {copied ? `✓ ${t.sections.emailCopied}` : t.sections.copyEmail}
                </button>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 rounded-xl border border-line bg-bg/60 px-4 py-3 font-mono text-sm transition-all hover:translate-x-1 hover:border-accent/60"
                >
                  <span className="text-muted group-hover:text-fg">{s.label}</span>
                  <span className="flex items-center gap-2 text-accent">
                    {s.handle}
                    <ArrowUpRight size={14} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </a>
              ))}
              <button
                type="button"
                onClick={() => fx.openTerminal('contact')}
                className="flex items-center gap-3 rounded-xl border border-dashed border-line px-4 py-3 text-left font-mono text-sm text-muted transition-colors hover:border-accent/60 hover:text-accent"
              >
                <TerminalFace className="size-5 text-accent" />
                <span>
                  <span className="text-accent">$</span> contact
                </span>
              </button>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
