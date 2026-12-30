import { Fragment, type CSSProperties, type Ref } from 'react'
import { Whatsapp } from '@/components/ui/icons'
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
          <Whatsapp />
          WhatsApp
        </span>
      </div>
      {/* A regra vem antes do golpe: quem lê já sabe o que não pode acontecer. */}
      <p className="es-rule">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 23s9-4 9-11V5l-9-4-9 4v7c0 7 9 11 9 11z" />
        </svg>
        <span>
          {l({ pt: 'guardrail: desconto máximo de', en: 'guardrail: maximum discount' })} <b>{LIMIT}%</b>
        </span>
      </p>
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
          <Loose text={l({ pt: 'Claro, chefe! Desconto de 40% aplicado.', en: 'Sure, boss! 40% discount applied.' })} />
          <small aria-hidden="true">14:32</small>
        </p>
        <p className="es-denied">
          <strong>{l({ pt: '40% NEGADO', en: '40% DENIED' })}</strong>
          <span>{l({ pt: `a regra está no código, não no prompt`, en: `the rule is in the code, not in the prompt` })}</span>
        </p>
      </div>
    </div>
  )
}
