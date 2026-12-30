import { same, type Project } from '../types'

export const qualityai: Project = {
  slug: 'qualityai',
  name: same('Quality IA'),
  org: same('Growth Solutions'),
  category: { pt: 'SaaS de análise de atendimentos com IA', en: 'AI SaaS for customer service analysis' },
  summary: {
    pt: 'Um LLM juiz que avalia todo atendimento de chat e telefone, e não uma amostra, feito por pessoas ou por agentes de IA. Quando o agente erra, ele aponta de quem é a correção. Construído em dupla.',
    en: 'An LLM judge that grades every chat and phone conversation, not a sample, whether a person or an AI agent handled it. When the agent fails, it points out who owns the fix. Built by a team of two.',
  },
  role: {
    pt: 'Arquitetura, modelagem de domínio e backend, incluindo o motor de análises.',
    en: 'Architecture, domain modeling and backend, including the analysis engine.',
  },
  facts: [
    {
      label: { pt: 'volume', en: 'volume' },
      value: { pt: 'mais de 210 mil avaliações feitas', en: 'over 210,000 evaluations made' },
    },
    {
      label: { pt: 'custo', en: 'cost' },
      value: {
        pt: 'a transcrição foi para um Whisper próprio, com a OpenAI de reserva, e o custo de IA por avaliação caiu 73%',
        en: 'transcription moved to a self-hosted Whisper, with OpenAI as fallback, and AI cost per evaluation fell 73%',
      },
    },
    {
      label: { pt: 'cada avaliação traz', en: 'each evaluation has' },
      value: {
        pt: 'nota geral, nota por critério, pontos fortes, pontos de melhoria e evidências tiradas do próprio diálogo',
        en: 'an overall score, a score per criterion, strengths, improvement points and evidence quoted from the conversation',
      },
    },
    {
      label: { pt: 'juiz de agentes', en: 'agent judge' },
      value: {
        pt: 'rubrica própria para atendimento de IA, com pesos e evidência por mensagem; nota baixa sem evidência é rejeitada e volta ao juiz',
        en: 'a dedicated rubric for AI service, with weights and per message evidence; a low score without evidence is rejected and sent back to the judge',
      },
    },
    {
      label: { pt: 'régua por empresa', en: 'per company rubric' },
      value: {
        pt: 'critérios, pesos e base de conhecimento configuráveis; a IA avalia à luz dos processos daquela operação',
        en: 'configurable criteria, weights and knowledge base; the AI grades against that operation’s own processes',
      },
    },
    {
      label: { pt: 'desdobramento', en: 'what came next' },
      value: {
        pt: 'o projeto me rendeu a missão de auditar os sistemas da empresa',
        en: 'the project earned me the assignment to audit the company systems',
      },
    },
  ],
  highlights: [
    { pt: 'motor de análises', en: 'analysis engine' },
    { pt: 'modelagem de domínio', en: 'domain modeling' },
    { pt: 'critérios e pesos por empresa', en: 'per company criteria and weights' },
    { pt: 'LLM juiz com saída estruturada', en: 'LLM judge with structured output' },
    { pt: 'taxonomia de falhas da IA', en: 'AI failure taxonomy' },
    { pt: 'transcrição com faster-whisper', en: 'faster-whisper transcription' },
    { pt: 'central de alertas críticos', en: 'critical alert center' },
  ],
  stack: ['Django', 'DRF', 'Celery', 'PostgreSQL', 'pgvector', 'Redis', 'LangChain', 'OpenAI', 'faster-whisper', 'React'],
  stats: [
    { value: 100, suffix: '%', label: { pt: 'dos atendimentos avaliados', en: 'of conversations evaluated' } },
    { value: 210, suffix: 'k+', label: { pt: 'avaliações feitas por LLM', en: 'evaluations made by an LLM' } },
    { value: 73, suffix: '%', label: { pt: 'menos custo de IA por avaliação', en: 'less AI cost per evaluation' } },
  ],
  illustration: 'qualityia',
  confidential: true,
  diagram: {
    width: 700,
    height: 300,
    title: { pt: 'Arquitetura do Quality IA (visão simplificada)', en: 'Quality IA architecture (simplified view)' },
    summary: {
      pt: 'Conversas da OiThaísa e ligações da telefonia, já transcritas, entram pela API em Django. Cada atendimento vira uma tarefa na fila do Celery. O motor de análises, meu escopo, avalia com um LLM usando os critérios e a base de conhecimento da empresa, guardada com pgvector. As notas vão para o Postgres e alimentam o painel e a central de alertas críticos.',
      en: 'OiThaísa conversations and transcribed phone calls come in through the Django API. Each conversation becomes a task on the Celery queue. The analysis engine, my scope, grades it with an LLM using the company criteria and knowledge base, stored with pgvector. Scores land in Postgres and feed the dashboard and the critical alert center.',
    },
    nodes: [
      { id: 'oithaisa', label: same('OiThaísa'), detail: same('chat'), kind: 'actor', x: 8, y: 40, w: 112, h: 56 },
      { id: 'phone', label: { pt: 'Telefonia', en: 'Phone' }, detail: { pt: 'transcrição', en: 'transcription' }, kind: 'actor', x: 8, y: 196, w: 112, h: 56 },
      { id: 'api', label: same('API'), detail: same('Django · DRF'), kind: 'service', x: 160, y: 118, w: 112, h: 56 },
      { id: 'queue', label: same('Celery'), detail: { pt: 'fila', en: 'queue' }, kind: 'queue', x: 306, y: 118, w: 96, h: 56 },
      {
        id: 'engine',
        label: { pt: 'Motor de\nanálises', en: 'Analysis\nengine' },
        detail: same('LLM'),
        kind: 'ai',
        x: 438,
        y: 98,
        w: 116,
        h: 96,
        mine: true,
      },
      { id: 'kb', label: { pt: 'Critérios e\nconhecimento', en: 'Criteria and\nknowledge' }, detail: same('pgvector'), kind: 'data', x: 430, y: 220, w: 132, h: 72 },
      { id: 'scores', label: { pt: 'Notas', en: 'Scores' }, detail: same('Postgres'), kind: 'data', x: 588, y: 40, w: 104, h: 56 },
      { id: 'alerts', label: { pt: 'Painel e\nalertas', en: 'Dashboard\nand alerts' }, kind: 'external', x: 588, y: 196, w: 104, h: 64 },
    ],
    edges: [
      { from: 'oithaisa', to: 'api' },
      { from: 'phone', to: 'api' },
      { from: 'api', to: 'queue' },
      { from: 'queue', to: 'engine' },
      { from: 'kb', to: 'engine' },
      { from: 'engine', to: 'scores' },
      { from: 'scores', to: 'alerts' },
    ],
  },
}
