import './shell.css'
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
    // As espaciais escolhem sozinhas onde abrir: o endereço pode apontar um projeto ou uma seção.
    if (!space) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [space])
  return (
    <HomeContext value={SPACE_HOME}>
      <FxProvider>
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
    </HomeContext>
  )
}

export function ContactLinks() {
  const { l, locale } = useLocale()
  return (
    <ul className="v-links">
      <li>
        <a href={`mailto:${contact.email}`} target="_blank" rel="noopener noreferrer"><Typed text={contact.email} after={600} /></a>
      </li>
      <li>
        <a href={whatsappUrl(l(contact.whatsapp.message))} target="_blank" rel="noopener noreferrer"><Typed text="WhatsApp" after={600} /></a>
      </li>
      <li>
        <a href={contact.linkedin.href} target="_blank" rel="noopener noreferrer"><Typed text="LinkedIn" after={600} /></a>
      </li>
      <li>
        <a href={contact.github.href} target="_blank" rel="noopener noreferrer"><Typed text="GitHub" after={600} /></a>
      </li>
      <li>
        <a href={`/resume/lucas-r-goveia-${locale}.pdf`} target="_blank" rel="noopener noreferrer"><Typed text={l({ pt: 'Currículo', en: 'Resume' })} after={600} /></a>
      </li>
      <li>
        <a href={l(channel.site)} target="_blank" rel="noopener noreferrer"><Typed text={l({ pt: 'Sommelier de Código', en: 'Code Sommelier' })} after={600} /></a>
      </li>
    </ul>
  )
}
