import { Link } from 'react-router-dom'
import { FileDown, Github, Linkedin, Mail, Youtube } from '@/components/ui/icons'
import { contact } from '@/content/contact'
import { channel, slogan } from '@/content/story'
import { useLocale } from '@/i18n/useLocale'
import { Say } from '../espaco/Say'
import { Typed } from '../espaco/Typed'
import { Win } from '../espaco/Win'

/** O fim da viagem é uma conversa: quem visita escreve no terminal, e a mensagem abre pronta no WhatsApp. */
export function End() {
  const { l, locale } = useLocale()
  const links = [
    { icon: Mail, name: 'E-mail', value: contact.email, href: `mailto:${contact.email}` },
    { icon: Linkedin, name: 'LinkedIn', value: contact.linkedin.handle, href: contact.linkedin.href },
    { icon: Github, name: 'GitHub', value: contact.github.handle, href: contact.github.href },
    { icon: FileDown, name: l({ pt: 'Currículo', en: 'Resume' }), value: l({ pt: 'abrir em PDF', en: 'open the PDF' }), href: `/resume/lucas-r-goveia-${locale}.pdf` },
    { icon: Youtube, name: l({ pt: 'Sommelier de Código', en: 'Code Sommelier' }), value: channel.host, href: l(channel.site) },
  ]
  return (
    <div>
      <h2>
        <Typed text={l({ pt: 'Vamos conversar?', en: "Let's talk?" })} />
      </h2>
      <Win path={l({ pt: '~/contato', en: '~/contact' })} className="es-talk">
        <Say label={l({ pt: 'Sua mensagem para o Lucas', en: 'Your message to Lucas' })} hint={l({ pt: 'escreva sua mensagem', en: 'write your message' })} />
        <ul className="es-ways">
          {links.map((way) => (
            <li key={way.name}>
              <a href={way.href} target="_blank" rel="noopener noreferrer">
                <way.icon size={22} />
                <span>
                  <b>{way.name}</b> <small>{way.value}</small>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Win>
      <p className="es-sign">
        <img src="/img/sommelier/assinatura.svg" alt="Sommelier" width={3132} height={956} loading="lazy" />
        <span>
          {l(slogan)}{' '}
          <Link to="/about">{l({ pt: 'O que eu construo', en: 'What I build' })}</Link>
        </span>
      </p>
    </div>
  )
}
