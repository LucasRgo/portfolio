import { channelLabel, productionAgents } from './agents'
import type { L10n } from './types'

/**
 * Agentes apresentados pela profissão: quem visita entende o trabalho sem conhecer o sistema.
 * Os seis primeiros rodam na OiThaísa; os demais o Lucas fez como freelancer ou em produto próprio.
 */
export interface Member {
  id: string
  /** Uma ou duas palavras, para o rótulo do planeta. */
  short: L10n
  role: L10n
  job: L10n
  /** Onde trabalha e com o quê. */
  desk: L10n
  /** O que não depende do modelo. */
  rule?: { kind: 'guardrail' | 'handoff' | 'examples'; text: L10n }
}

const ROLES: Record<string, { short: L10n; role: L10n }> = {
  a24: { short: { pt: 'Guincho 24h', en: 'Roadside 24/7' }, role: { pt: 'Atendente de guincho', en: 'Roadside dispatcher' } },
  growth: { short: { pt: 'Recepcionista', en: 'Receptionist' }, role: { pt: 'Recepcionista', en: 'Receptionist' } },
  amigomedico: { short: { pt: 'Secretária médica', en: 'Medical secretary' }, role: { pt: 'Secretária médica', en: 'Medical secretary' } },
  pulso: { short: { pt: 'Assistente de RH', en: 'HR assistant' }, role: { pt: 'Assistente de RH', en: 'HR assistant' } },
  neoticket: { short: { pt: 'Suporte a eventos', en: 'Event support' }, role: { pt: 'Suporte a eventos', en: 'Event support' } },
  associado: { short: { pt: 'Suporte ao cliente', en: 'Customer support' }, role: { pt: 'Suporte ao cliente', en: 'Customer support' } },
}

const company: Member[] = productionAgents.map((a) => {
  const desk = (locale: 'pt' | 'en') => `OiThaísa, ${a.channels.map((c) => channelLabel[c][locale]).join(', ')} · ${a.tools.length} tools`
  return { id: a.id, ...ROLES[a.id]!, job: a.job, desk: { pt: desk('pt'), en: desk('en') }, rule: { kind: 'guardrail', text: a.guard } }
})

const own: Member[] = [
  {
    id: 'sdr',
    short: { pt: 'Vendedor (SDR)', en: 'Sales rep (SDR)' },
    role: { pt: 'Vendedor (SDR)', en: 'Sales rep (SDR)' },
    job: { pt: 'Qualifica leads e tira as dúvidas de quem só está curioso', en: 'Qualifies leads and answers questions from the curious' },
    desk: { pt: 'freelancer, para clientes', en: 'freelance, for clients' },
    rule: { kind: 'handoff', text: { pt: 'o humano entra só na hora de fechar a venda', en: 'a human steps in only to close the sale' } },
  },
  {
    id: 'secretaria',
    short: { pt: 'Secretária', en: 'Secretary' },
    role: { pt: 'Secretária executiva', en: 'Executive assistant' },
    job: { pt: 'Anota recados, marca na agenda, organiza o que aconteceu e abre chamados', en: 'Takes messages, books the calendar, keeps track of events and opens tickets' },
    desk: { pt: 'freelancer, para clientes', en: 'freelance, for clients' },
  },
  {
    id: 'agendai',
    short: { pt: 'Agenda de salão', en: 'Salon booking' },
    role: { pt: 'Recepcionista de salão', en: 'Salon receptionist' },
    job: { pt: 'Marca horários em salões e barbearias em linguagem natural', en: 'Books salon and barbershop appointments in natural language' },
    desk: { pt: 'AgendAI, produto próprio, WhatsApp', en: 'AgendAI, own product, WhatsApp' },
  },
]

export const crew: Member[] = [...company, ...own]

/** O buraco negro no centro das órbitas: o que segura os agentes. Os exemplos são travas reais de `agents.ts`. */
export const core: Member = {
  id: 'guardrails',
  short: { pt: 'Guardrails', en: 'Guardrails' },
  role: { pt: 'Guardrails', en: 'Guardrails' },
  job: { pt: 'A regra crítica fica no código, não no prompt', en: 'Critical rules live in code, not in the prompt' },
  desk: { pt: 'valem mesmo quando alguém convence o LLM', en: 'they hold even when someone talks the LLM into it' },
  rule: { kind: 'examples', text: { pt: 'CPF não passa pelo modelo; desistir da vaga pede confirmação dupla', en: 'IDs never reach the model; dropping an application needs a double check' } },
}
