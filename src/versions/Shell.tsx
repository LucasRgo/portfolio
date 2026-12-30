import './shell.css'
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion'
import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { HomeContext } from '@/components/layout/home'
import { contact, whatsappUrl } from '@/content/contact'
import { profile } from '@/content/profile'
import { channel } from '@/content/story'
import { FxProvider } from '@/fx/FxProvider'
import { LanguageSwitcher } from '@/i18n/LanguageSwitcher'
import { useLocale } from '@/i18n/useLocale'
import { Typed } from './espaco/Typed'

export const SPACE_HOME = '/'

/** Moldura das versões em teste. As espaciais não têm barra: cada uma navega do seu jeito. */
export function Shell({ id, space = false, children }: { id: string; space?: boolean; children: ReactNode }) {
  const { locale, setLocale } = useLocale()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])
  return (
    <HomeContext value={SPACE_HOME}>
      <LazyMotion features={domAnimation}>
        <MotionConfig reducedMotion="user">
          <FxProvider boot={false}>
            <div className={`v v-${id} ${space ? 'v-space' : ''}`}>
              {space ? (
                <LanguageSwitcher className="es-lang" />
              ) : (
                <header className="v-top">
                  <Link to="/">{profile.name}</Link>
                  <button type="button" onClick={() => setLocale(locale === 'pt' ? 'en' : 'pt')}>
                    {locale === 'pt' ? 'English' : 'Português'}
                  </button>
                </header>
              )}
              <main id="main">{children}</main>
            </div>
          </FxProvider>
        </MotionConfig>
      </LazyMotion>
    </HomeContext>
  )
}

export function ContactLinks() {
  const { l, locale } = useLocale()
  return (
    <ul className="v-links">
      <li>
        <a href={`mailto:${contact.email}`}><Typed text={contact.email} after={600} /></a>
      </li>
      <li>
        <a href={whatsappUrl(l(contact.whatsapp.message))}><Typed text="WhatsApp" after={600} /></a>
      </li>
      <li>
        <a href={contact.linkedin.href}><Typed text="LinkedIn" after={600} /></a>
      </li>
      <li>
        <a href={contact.github.href}><Typed text="GitHub" after={600} /></a>
      </li>
      <li>
        <a href={`/resume/lucas-r-goveia-${locale}.pdf`}><Typed text={l({ pt: 'Currículo', en: 'Resume' })} after={600} /></a>
      </li>
      <li>
        <a href={channel.href}><Typed text="Sommelier de Código" after={600} /></a>
      </li>
    </ul>
  )
}
