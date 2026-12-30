import { productionAgents } from '../agents'
import { same, type Project } from '../types'

export const oithaisa: Project = {
  slug: 'oithaisa',
  name: same('OiThaísa'),
  aka: { pt: 'antigo G Chat', en: 'formerly G Chat' },
  org: same('Growth Solutions'),
  category: {
    pt: 'Plataforma omnichannel multitenant com agentes de IA',
    en: 'Multitenant omnichannel platform with AI agents',
  },
  status: { tone: 'live', label: { pt: 'em produção desde nov 2026', en: 'in production since Nov 2026' } },
  summary: {
    pt: 'Plataforma de atendimento em que agentes de IA atendem por voz, telefone e WhatsApp, chamam as ferramentas do negócio e passam para um humano quando é a hora. Alimenta o Quality IA e vai ser vendida como produto.',
    en: 'A service platform where AI agents answer by voice, phone and WhatsApp, call the business tools and hand over to a human when it is time. It feeds Quality IA and will be sold as a product.',
  },
  role: {
    pt: 'Toda a camada de agentes de IA e de voz, e boa parte do backend em Go.',
    en: 'The whole AI and voice agent layer, and a large part of the Go backend.',
  },
  facts: [
    {
      label: { pt: 'a Thaísa atua como', en: 'Thaísa works as' },
      value: {
        pt: 'assistência 24h, entrevistadora por voz, assistente de recrutamento, recepcionista de saúde com Pix, atendente de eventos, recepcionista da empresa e totem em feira',
        en: '24/7 assistance agent, voice interviewer, recruiting assistant, healthcare receptionist taking Pix payments, event attendant, company receptionist and a trade show kiosk',
      },
    },
    {
      label: { pt: 'voz', en: 'voice' },
      value: {
        pt: 'Asterisk e WebRTC entram no Pipecat; um modelo fala ao vivo e outro decide as ferramentas no nosso backend, em 0,6 a 1,5 s por decisão',
        en: 'Asterisk and WebRTC feed Pipecat; one model talks live while another decides tools in our backend, in 0.6 to 1.5 s per decision',
      },
    },
    {
      label: { pt: 'latência', en: 'latency' },
      value: {
        pt: 'no benchmark, a decisão de rota caiu de 1.151 para 243 ms (79% menos)',
        en: 'in the benchmark, the routing decision went from 1,151 to 243 ms (79% less)',
      },
    },
    {
      label: { pt: 'dados', en: 'data' },
      value: {
        pt: 'Postgres com tenant por linha e RLS; uma empresa pode ir para um banco dedicado com o mesmo schema',
        en: 'Postgres with row level tenancy and RLS; a company can move to a dedicated database with the same schema',
      },
    },
    {
      label: { pt: 'produção', en: 'production' },
      value: {
        pt: 'k3s com deploy pelo GitHub Actions; se a IA falha numa ligação, ela cai na fila humana',
        en: 'k3s deployed through GitHub Actions; if the AI fails on a call, it falls back to the human queue',
      },
    },
  ],
  highlights: [
    { pt: 'agente de voz com dois modelos', en: 'two model voice agent' },
    { pt: 'tool calling com guardrails em código', en: 'tool calling with guardrails in code' },
    { pt: 'evals com cliente simulado e LLM juiz', en: 'evals with a simulated customer and LLM judge' },
    { pt: 'tenant por linha com RLS', en: 'row level tenancy with RLS' },
    { pt: 'k3s em produção', en: 'k3s in production' },
    { pt: 'avatar em WebGL com sincronia labial', en: 'WebGL avatar with lip sync' },
  ],
  stack: ['Go', 'Python', 'Pipecat', 'OpenAI', 'Asterisk', 'WebRTC', 'whatsmeow', 'PostgreSQL', 'Redis', 'k3s', 'React', 'WebGL'],
  stats: [
    { value: productionAgents.length, label: { pt: 'agentes de IA em produção', en: 'AI agents in production' } },
    { value: 6, label: { pt: 'canais: WhatsApp, Instagram, TikTok, e-mail, RCS e telefone', en: 'channels: WhatsApp, Instagram, TikTok, email, RCS and phone' } },
    { value: 73, label: { pt: 'ferramentas que os agentes chamam', en: 'tools the agents call' } },
  ],
  illustration: 'oithaisa',
  confidential: true,
  diagram: {
    width: 700,
    height: 344,
    title: {
      pt: 'Arquitetura da OiThaísa (visão simplificada)',
      en: 'OiThaísa architecture (simplified view)',
    },
    summary: {
      pt: 'Mensagens de WhatsApp, Instagram, TikTok, e-mail e RCS entram pela API em Go, que roteia cada conversa pela fila de atendimento. Ligações chegam pelo Asterisk e o totem pelo WebRTC direto na camada de agentes, meu escopo, que conversa com a API para chamar as ferramentas. Redis faz o tempo real entre réplicas e o Postgres guarda os dados com tenant por linha. Tudo roda em k3s, e cada conversa segue para o Quality IA.',
      en: 'WhatsApp, Instagram, TikTok, email and RCS messages enter through the Go API, which routes each conversation through the service queue. Calls arrive through Asterisk and the kiosk over WebRTC straight into the agent layer, my scope, which talks to the API to call tools. Redis carries realtime between replicas and Postgres stores data with row level tenancy. Everything runs on k3s, and every conversation goes on to Quality IA.',
    },
    groups: [{ id: 'cluster', label: same('k3s · produção'), x: 122, y: 8, w: 440, h: 328 }],
    nodes: [
      { id: 'msgs', label: { pt: 'Mensagens', en: 'Messages' }, detail: same('WhatsApp · IG · RCS'), kind: 'actor', x: 4, y: 40, w: 104, h: 52 },
      { id: 'phone', label: { pt: 'Telefone', en: 'Phone' }, detail: same('Asterisk'), kind: 'actor', x: 4, y: 148, w: 104, h: 52 },
      { id: 'kiosk', label: { pt: 'Totem', en: 'Kiosk' }, detail: same('WebRTC'), kind: 'actor', x: 4, y: 260, w: 104, h: 52 },
      { id: 'api', label: same('API Go'), detail: same('chi · pgx · sqlc'), kind: 'service', x: 140, y: 40, w: 128, h: 52 },
      { id: 'queue', label: { pt: 'Fila e\nroteamento', en: 'Queue and\nrouting' }, detail: same('handoff'), kind: 'queue', x: 296, y: 28, w: 120, h: 76 },
      { id: 'redis', label: same('Redis'), detail: same('pub/sub'), kind: 'data', x: 140, y: 252, w: 128, h: 52 },
      { id: 'pg', label: same('Postgres'), detail: { pt: 'tenant por linha · RLS', en: 'row tenancy · RLS' }, kind: 'data', x: 296, y: 252, w: 120, h: 64 },
      {
        id: 'agents',
        label: { pt: 'Agentes\nde IA', en: 'AI\nagents' },
        detail: same('Python · Pipecat'),
        kind: 'ai',
        x: 444,
        y: 116,
        w: 104,
        h: 112,
        mine: true,
      },
      { id: 'quality', label: same('Quality IA'), detail: { pt: 'nota', en: 'scoring' }, kind: 'external', x: 588, y: 144, w: 104, h: 56 },
    ],
    edges: [
      { from: 'msgs', to: 'api' },
      { from: 'api', to: 'queue', both: true },
      { from: 'queue', to: 'agents', both: true },
      { from: 'phone', to: 'agents' },
      { from: 'kiosk', to: 'agents' },
      { from: 'api', to: 'redis' },
      { from: 'api', to: 'pg' },
      { from: 'cluster', to: 'quality', dashed: true },
    ],
  },
}
