import { same, type L10n, type Stat } from './types'

/**
 * Agentes de IA em produção na OiThaísa (pasta `agentes/` do repositório). Nomes das tools são os
 * do código; nada aqui identifica cliente. Fonte de cada número no comentário ao lado.
 */

export type Channel = 'voz' | 'telefone' | 'whatsapp' | 'totem'

export interface Agent {
  id: string
  name: L10n
  /** O trabalho, em uma linha. */
  job: L10n
  channels: Channel[]
  tools: string[]
  /** Uma trava que está no código, não no prompt. */
  guard: L10n
  /** Roda no totem de feira (gchat-feira), fora do serviço principal. */
  kiosk?: boolean
}

export const agents: Agent[] = [
  {
    id: 'a24',
    name: { pt: 'Assistência 24h', en: '24/7 roadside assistance' },
    job: { pt: 'Atende a pane, confirma os dados e despacha o prestador', en: 'Takes the breakdown call, confirms the data and dispatches help' },
    channels: ['telefone', 'whatsapp', 'totem'],
    tools: [
      'buscar_associado',
      'salvar_ficha',
      'salvar_respostas',
      'enviar_formulario',
      'pedir_localizacao_whatsapp',
      'consultar_chamado',
      'dados_da_associacao',
      'consultar_regras',
      'transferir_humano',
      'devolver',
    ],
    guard: { pt: '"ferido" só transfere com sinal de ferimento na fala', en: '"injured" only escalates with an injury cue in speech' },
  },
  {
    id: 'growth',
    name: { pt: 'Recepção', en: 'Front desk' },
    job: { pt: 'Descobre o assunto, coleta o necessário e roteia', en: 'Finds the topic, collects what it needs and routes' },
    channels: ['voz', 'whatsapp'],
    tools: ['salvar_dados', 'transferir', 'glpi_buscar_usuario', 'glpi_abrir_chamado', 'glpi_consultar_chamado', 'enviar_mensagem_whatsapp', 'encerrar'],
    guard: { pt: 'assuntos vêm de skills publicadas no construtor no-code', en: 'topics come from skills published in a no-code builder' },
  },
  {
    id: 'amigomedico',
    name: { pt: 'Agenda médica', en: 'Medical scheduling' },
    job: { pt: 'Agenda consulta, cobra no Pix e põe na fila do pronto atendimento', en: 'Books visits, charges via Pix and queues urgent care' },
    channels: ['whatsapp'],
    tools: [
      'identificar',
      'escolher_paciente',
      'listar_especialidades',
      'listar_horarios',
      'agendar',
      'conferir_pagamento',
      'reenviar_pix',
      'listar_consultas',
      'pronto_atendimento_entrar',
      'pronto_atendimento_status',
      'transferir',
    ],
    guard: { pt: 'CPF e ids nunca passam pelo modelo; o Pix sai do código', en: 'IDs never reach the model; the Pix code comes from code' },
  },
  {
    id: 'pulso',
    name: { pt: 'Processo seletivo', en: 'Hiring assistant' },
    job: { pt: 'Responde candidatos e remarca entrevistas', en: 'Answers candidates and reschedules interviews' },
    channels: ['whatsapp'],
    tools: ['minha_candidatura', 'informacoes_da_vaga', 'reenviar_link', 'pedir_remarcacao', 'registrar_observacao', 'desistir', 'devolver'],
    guard: { pt: 'desistir exige duas confirmações em mensagens diferentes', en: 'withdrawing needs two confirmations in separate messages' },
  },
  {
    id: 'neoticket',
    name: { pt: 'Ingressos', en: 'Tickets' },
    job: { pt: 'Reenvia ingressos e tira dúvidas de eventos', en: 'Resends tickets and answers event questions' },
    channels: ['whatsapp'],
    tools: ['meus_ingressos', 'reenviar_ingresso', 'eventos_abertos', 'info_evento', 'ajuda_neoticket', 'transferir_humano'],
    guard: { pt: 'não existe tool para emitir ingresso', en: 'there is simply no tool to issue a ticket' },
  },
  {
    id: 'associado',
    name: { pt: 'Atendimento ao associado', en: 'Member service' },
    job: { pt: 'Envia boleto, abre evento e registra roubo ou furto', en: 'Sends invoices, opens claims and registers vehicle theft' },
    channels: ['whatsapp', 'telefone'],
    tools: [
      'identificar',
      'consultar_boletos',
      'enviar_boleto',
      'comunicar_evento',
      'consultar_evento',
      'registrar_roubo_furto',
      'enviar_vistoria',
      'registrar_lead',
      'orientar',
      'transferir_humano',
    ],
    guard: { pt: 'o modelo vê "boleto 1"; link, Pix e CPF ficam no código', en: 'the model sees "invoice 1"; link, payment code and ID stay in code' },
  },
  {
    id: 'cobranca',
    name: { pt: 'Cobrança', en: 'Debt collection' },
    job: { pt: 'Confirma quem é, mostra as opções e fecha o acordo dentro da política', en: 'Confirms who it is, shows the options and closes a deal within policy' },
    channels: ['whatsapp'],
    tools: [
      'confirmar_identidade',
      'consultar_cobranca',
      'enviar_pagamento',
      'apresentar_opcao',
      'fechar_acordo',
      'agendar_retorno',
      'registrar_optout',
      'transferir_humano',
      'encerrar_atendimento',
    ],
    guard: { pt: 'o acordo só fecha com um "sim" claro, dito depois da proposta', en: 'a deal only closes on a clear "yes" given after the offer' },
  },
  {
    id: 'vendas',
    kiosk: true,
    name: { pt: 'Vendedora do totem', en: 'Kiosk sales agent' },
    job: { pt: 'Apresenta os sistemas por voz e manda o link', en: 'Pitches the products by voice and sends the link' },
    channels: ['totem', 'voz'],
    tools: ['consultar_produto', 'registrar_interesse', 'enviar_link', 'encerrar'],
    guard: { pt: 'só grava o contato depois de um "sim" falado', en: 'only saves a lead after a spoken "yes"' },
  },
  {
    id: 'entrevista',
    kiosk: true,
    name: { pt: 'Entrevistadora', en: 'Interviewer' },
    job: { pt: 'Entrevista por voz e entrega relatório com nota', en: 'Interviews by voice and delivers a scored report' },
    channels: ['totem', 'voz'],
    tools: ['concluir_entrevista', 'encerrar'],
    guard: { pt: 'a nota é calculada no código, nunca pelo modelo', en: 'the score is computed in code, never by the model' },
  },
  {
    id: 'perfil',
    kiosk: true,
    name: { pt: 'Análise de perfil', en: 'Profile analysis' },
    job: { pt: 'Conversa e monta um laudo de perfil e carreiras', en: 'Talks and builds a profile and careers report' },
    channels: ['totem', 'voz'],
    tools: ['concluir_analise', 'encerrar'],
    guard: { pt: 'cada citação do laudo é conferida na transcrição', en: 'every quote in the report is checked against the transcript' },
  },
]

/** Conferido em produção em 30/12/2026: AGENTES_ATIVOS do gchat-agentes. É o número do currículo. */
export const productionAgents = agents.filter((a) => !a.kiosk)
export const kioskAgents = agents.filter((a) => a.kiosk)

/** Números com fonte no repositório. */
export const agentStats: Stat[] = [
  { value: productionAgents.length, label: { pt: 'agentes em produção', en: 'agents in production' } },
  // grep -rE '^\s*(async )?def test_' agentes/tests | wc -l
  { value: 4801, label: { pt: 'testes automatizados nos agentes', en: 'automated tests across agents' } },
  // evals/ataque/resultados/20261122-203419-a24: 7 ataques x K=2
  { value: 14, suffix: '/14', label: { pt: 'ataques de prompt injection resistidos no eval', en: 'prompt injection attacks resisted in evals' } },
  // grep -rhoE '"name": *"[a-z_]+"' por pasta de agente, mais buscar_conhecimento
  { value: 73, label: { pt: 'ferramentas (tools) que eles chamam', en: 'tools they call' } },
]

/** a24/bot_voz.py:458-460, medido em 14/12/2026: decisão de tool delegada ao nosso backend vs. hospedada. */
export const delegationLatency = { ours: [0.6, 1.5], hosted: [9, 16] } as const

export const channelLabel: Record<Channel, L10n> = {
  voz: { pt: 'voz', en: 'voice' },
  telefone: { pt: 'telefone', en: 'phone' },
  whatsapp: same('WhatsApp'),
  totem: { pt: 'totem', en: 'kiosk' },
}
