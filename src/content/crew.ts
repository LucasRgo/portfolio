import { channelLabel, productionAgents } from './agents'
import type { L10n } from './types'

/**
 * Agentes apresentados pela profissão: quem visita entende o trabalho sem conhecer o sistema.
 * Os sete primeiros rodam na OiThaísa; os demais o Lucas fez como freelancer ou em produto próprio.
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

/** O trabalho contado para quem visita; `rule` é a trava de `agents.ts` dita sem jargão interno. */
const ROLES: Record<string, Pick<Member, 'short' | 'role' | 'job'> & { rule: L10n; kind?: 'examples' }> = {
  a24: {
    short: { pt: 'Guincho 24h', en: 'Roadside 24/7' },
    role: { pt: 'Atendente de guincho', en: 'Roadside dispatcher' },
    job: { pt: 'O carro parou na estrada: ele acha o cadastro, pega a localização e aciona o guincho', en: 'A car breaks down: it finds the record, gets the location and sends the tow truck' },
    rule: { pt: 'ele só chama um humano por ferimento se a pessoa falou em ferimento', en: 'it only escalates an injury if the caller actually mentioned one' },
  },
  growth: {
    short: { pt: 'Recepcionista', en: 'Receptionist' },
    role: { pt: 'Recepcionista', en: 'Receptionist' },
    job: { pt: 'Atende por voz ou WhatsApp, entende o problema, abre o chamado e transfere para o setor certo', en: 'Answers by voice or WhatsApp, understands the problem, opens the ticket and transfers to the right team' },
    kind: 'examples',
    rule: { pt: 'cada assunto é uma skill, publicada sem mexer em código', en: 'each topic is a skill, published without touching code' },
  },
  amigomedico: {
    short: { pt: 'Secretária médica', en: 'Medical secretary' },
    role: { pt: 'Secretária médica', en: 'Medical secretary' },
    job: { pt: 'Marca a consulta, cobra no Pix, confere o pagamento e põe na fila do pronto atendimento', en: 'Books the visit, charges via Pix, checks the payment and queues urgent care' },
    rule: { pt: 'o CPF nunca chega ao LLM, e quem gera o Pix é o código', en: 'personal IDs never reach the LLM, and code generates the payment' },
  },
  pulso: {
    short: { pt: 'Assistente de RH', en: 'HR assistant' },
    role: { pt: 'Assistente de RH', en: 'HR assistant' },
    job: { pt: 'Conta ao candidato em que etapa ele está, explica a vaga e cuida da remarcação da entrevista', en: 'Tells candidates where they stand, explains the job and handles interview rescheduling' },
    rule: { pt: 'ninguém perde a vaga por engano: desistir pede duas confirmações', en: 'no one drops out by accident: withdrawing takes two confirmations' },
  },
  neoticket: {
    short: { pt: 'Suporte a eventos', en: 'Event support' },
    role: { pt: 'Suporte a eventos', en: 'Event support' },
    job: { pt: 'Perdeu o ingresso? Ele encontra a compra, reenvia na hora e tira dúvidas sobre o evento', en: 'Lost your ticket? It finds the order, resends it right away and answers event questions' },
    rule: { pt: 'ninguém o convence a criar um ingresso: essa tool não existe', en: 'no one can talk it into creating a ticket: that tool does not exist' },
  },
  associado: {
    short: { pt: 'Suporte ao cliente', en: 'Customer support' },
    role: { pt: 'Suporte ao cliente', en: 'Customer support' },
    job: { pt: 'Manda a segunda via do boleto, registra roubo ou furto e acompanha o caso com o cliente', en: 'Resends invoices, reports vehicle theft and follows the case with the customer' },
    rule: { pt: 'o LLM só vê "boleto 1"; link, Pix e CPF ficam no código', en: 'the LLM only sees "invoice 1"; link, payment and ID stay in code' },
  },
  cobranca: {
    short: { pt: 'Cobrança', en: 'Collections' },
    role: { pt: 'Negociadora de dívidas', en: 'Debt negotiator' },
    job: { pt: 'Confirma com quem fala, explica o que está em aberto e negocia um acordo que cabe na política da empresa', en: 'Confirms who it is talking to, explains what is owed and negotiates a deal within company policy' },
    rule: { pt: 'o desconto vem do servidor, e o acordo só fecha depois de um "sim" claro', en: 'discounts come from the server, and a deal only closes after a clear "yes"' },
  },
}

const company: Member[] = productionAgents.map((a) => {
  // Espaço rígido: "· 10 tools" não se parte no fim da linha.
  const desk = (locale: 'pt' | 'en') => `OiThaísa: ${a.channels.map((c) => channelLabel[c][locale]).join(', ')} \u00b7\u00a0${a.tools.length}\u00a0tools`
  const { rule, kind = 'guardrail', ...who } = ROLES[a.id]!
  return { id: a.id, ...who, desk: { pt: desk('pt'), en: desk('en') }, rule: { kind, text: rule } }
})

const own: Member[] = [
  {
    id: 'sdr',
    short: { pt: 'Vendedor (SDR)', en: 'Sales rep (SDR)' },
    role: { pt: 'Vendedor (SDR)', en: 'Sales rep (SDR)' },
    job: { pt: 'Responde os curiosos, tira as dúvidas e separa quem quer comprar de verdade', en: 'Answers the curious, clears up doubts and picks out who really wants to buy' },
    desk: { pt: 'freelancer, para clientes', en: 'freelance, for clients' },
    rule: { kind: 'handoff', text: { pt: 'o vendedor humano entra só na hora de fechar a venda', en: 'the human rep steps in only to close the sale' } },
  },
  {
    id: 'secretaria',
    short: { pt: 'Secretária', en: 'Secretary' },
    role: { pt: 'Secretária executiva', en: 'Executive assistant' },
    job: { pt: 'Anota os recados, marca na agenda, organiza os acontecimentos e abre um chamado quando precisa', en: 'Takes messages, books the calendar, keeps track of what happened and opens a ticket when needed' },
    desk: { pt: 'freelancer, para clientes', en: 'freelance, for clients' },
  },
  {
    id: 'agendai',
    short: { pt: 'Agenda de salão', en: 'Salon booking' },
    role: { pt: 'Recepcionista de salão', en: 'Salon receptionist' },
    job: { pt: 'O cliente escreve do jeito que fala, e o horário sai marcado no salão ou na barbearia', en: 'Customers write the way they talk, and the salon or barbershop slot gets booked' },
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
