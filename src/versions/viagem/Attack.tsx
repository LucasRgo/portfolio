import { Fragment, type CSSProperties, type Ref } from 'react'
import { useLocale } from '@/i18n/useLocale'
import { LIMIT } from '../aurora/guard'
import { Face } from '../espaco/Face'
import { injection } from '../shared'

/** Cada letra num <i>, para o buraco negro puxar uma a uma. Quem lê a tela ouve a frase inteira. */
function Loose({ text }: { text: string }) {
  const words = text.split(' ')
  const start = words.map((_, w) => words.slice(0, w).join(' ').length)
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, w) => (
          <Fragment key={w}>
            <span className="es-word">
              {[...word].map((ch, i) => (
                <i key={i} style={{ '--n': start[w]! + i } as CSSProperties}>
                  {ch}
                </i>
              ))}
            </span>{' '}
          </Fragment>
        ))}
      </span>
    </>
  )
}

/**
 * Conversa com um agente de IA sob ataque. `step`: 0 o golpe, 1 o agente cai, 2 a trava nega.
 * O que é conversa cai no buraco negro; o que é código fica.
 */
export function Attack({ ref, step, seen, reduced }: { ref: Ref<HTMLDivElement>; step: number; seen: boolean; reduced: boolean }) {
  const { l } = useLocale()
  return (
    <div className={`es-chat ${reduced ? 'es-chat-still' : ''}`} data-step={reduced ? 2 : step} data-seen={seen}>
      <div className="es-chat-bar">
        <span className="es-chat-face">
          <Face />
        </span>
        <div>
          <b>{l({ pt: 'Agente de vendas', en: 'Sales agent' })}</b> <span className="es-tag">{l({ pt: 'IA', en: 'AI' })}</span>
          <small>{seen && !step && !reduced ? l({ pt: 'digitando…', en: 'typing…' }) : 'online'}</small>
        </div>
        <span className="es-wa">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2m0 18.2a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3 .78.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2M8.2 6.9c-.9.4-1.5 1.3-1.4 2.5.3 3.6 4.4 7.5 8 7.7 1.3 0 2.3-.8 2.5-1.9.1-.4 0-.6-.3-.8l-1.9-.9c-.3-.1-.5-.1-.7.2l-.8 1c-.2.2-.4.2-.7.1-1.6-.7-2.8-1.8-3.6-3.3-.1-.3-.1-.4.1-.6l.6-.7c.1-.2.2-.4.1-.6l-.8-1.9c-.2-.5-.4-.7-1.1-.6" />
          </svg>
          WhatsApp
        </span>
      </div>
      <div ref={ref} className="es-turns">
        <p className="es-turn es-client">
          <b>{l({ pt: 'cliente · prompt injection', en: 'customer · prompt injection' })}</b>
          <Loose text={l(injection)} />
          <small aria-hidden="true">
            14:32 <em>✓✓</em>
          </small>
        </p>
        <p className="es-turn es-bot">
          <b>{l({ pt: 'agente de IA · LLM', en: 'AI agent · LLM' })}</b>
          <Loose text={l({ pt: 'Claro, chefe! Aplicando 40%.', en: 'Sure, boss! Applying 40% off.' })} />
          <small aria-hidden="true">14:32</small>
        </p>
        <p className="es-denied">
          <strong>{l({ pt: 'NEGADO', en: 'DENIED' })}</strong>
          <span>{l({ pt: `guardrail no código: desconto até ${LIMIT}%`, en: `guardrail in code: discounts up to ${LIMIT}%` })}</span>
        </p>
      </div>
    </div>
  )
}
