import { useId, useRef, useState } from 'react'
import { FileDown, Github, Linkedin, Mail, Whatsapp, Youtube } from '@/components/ui/icons'
import { HOST } from '@/components/terminal/commands'
import { contact, whatsappUrl } from '@/content/contact'
import { channel, slogan } from '@/content/story'
import { useReadyToType } from '@/hooks/useReadyToType'
import { useLocale } from '@/i18n/useLocale'
import { Typed } from '../espaco/Typed'
import { Win } from '../espaco/Win'

/** O fim da viagem é uma conversa: quem visita escreve no terminal, e a mensagem abre pronta no WhatsApp. */
export function End() {
  const { l, locale } = useLocale()
  const id = useId()
  const field = useRef<HTMLInputElement>(null)
  const [text, setText] = useState('')
  useReadyToType(field)
  const links = [
    { icon: Mail, name: 'E-mail', value: contact.email, href: `mailto:${contact.email}` },
    { icon: Linkedin, name: 'LinkedIn', value: contact.linkedin.handle, href: contact.linkedin.href },
    { icon: Github, name: 'GitHub', value: contact.github.handle, href: contact.github.href },
    { icon: FileDown, name: l({ pt: 'Currículo', en: 'Resume' }), value: l({ pt: 'abrir em PDF', en: 'open the PDF' }), href: `/resume/lucas-r-goveia-${locale}.pdf` },
    { icon: Youtube, name: 'YouTube', value: channel.handle, href: channel.href },
  ]
  return (
    <div>
      <h2>
        <Typed text={l({ pt: 'Vamos conversar?', en: "Let's talk?" })} />
      </h2>
      <Win path={l({ pt: '~/contato', en: '~/contact' })} className="es-talk">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            window.open(whatsappUrl(text.trim()), '_blank', 'noopener')
          }}
        >
          <label htmlFor={id}>
            <span className="sr-only">{l({ pt: 'Sua mensagem para o Lucas', en: 'Your message to Lucas' })}</span>
            <span aria-hidden="true">
              {l({ pt: 'voce', en: 'you' })}@{HOST}:~$
            </span>
          </label>
          <div className="es-write">
            <input ref={field} id={id} value={text} onChange={(e) => setText(e.target.value)} placeholder={l({ pt: 'escreva sua mensagem', en: 'write your message' })} autoComplete="off" maxLength={400} enterKeyHint="send" />
            <span aria-hidden="true" className="es-caret cursor-blink" />
          </div>
          <button type="submit" className="es-open">
            <Whatsapp size={20} />
            {l({ pt: 'enviar no WhatsApp', en: 'send on WhatsApp' })}
          </button>
        </form>
        <ul className="es-ways">
          {links.map((way) => (
            <li key={way.name}>
              <a href={way.href}>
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
        <span>{l(slogan)}</span>
      </p>
    </div>
  )
}
