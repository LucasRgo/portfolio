import { useId, useRef, useState } from 'react'
import { Whatsapp } from '@/components/ui/icons'
import { whatsappUrl } from '@/content/contact'
import { HOST } from '@/content/host'
import { useReadyToType } from '@/hooks/useReadyToType'
import { useLocale } from '@/i18n/useLocale'

/** O campo de terminal em que quem visita escreve; a mensagem abre pronta no WhatsApp. */
export function Say({ label, hint }: { label: string; hint: string }) {
  const { l } = useLocale()
  const id = useId()
  const field = useRef<HTMLInputElement>(null)
  const [text, setText] = useState('')
  useReadyToType(field)
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        window.open(whatsappUrl(text.trim()), '_blank', 'noopener')
      }}
    >
      <label htmlFor={id}>
        <span className="sr-only">{label}</span>
        <span aria-hidden="true">
          {l({ pt: 'voce', en: 'you' })}@{HOST}:~$
        </span>
      </label>
      <div className="es-write">
        <input ref={field} id={id} value={text} onChange={(e) => setText(e.target.value)} placeholder={hint} autoComplete="off" maxLength={400} enterKeyHint="send" />
        <span aria-hidden="true" className="es-caret cursor-blink" />
      </div>
      <button type="submit" className="es-open">
        <Whatsapp size={20} />
        {l({ pt: 'enviar no WhatsApp', en: 'send on WhatsApp' })}
      </button>
    </form>
  )
}
