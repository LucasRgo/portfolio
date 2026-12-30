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
    pt: 'A arquitetura da plataforma, toda a camada de agentes de IA e de voz, e boa parte do backend em Go.',
    en: 'The platform architecture, the whole AI and voice agent layer, and a large part of the Go backend.',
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
        pt: 'Postgres com tenant por linha e RLS; quem precisa de isolamento vai para um banco dedicado, com o mesmo schema',
        en: 'Postgres with row level tenancy and RLS; a company that needs isolation gets a dedicated database with the same schema',
      },
    },
    {
      label: { pt: 'produção', en: 'production' },
      value: {
        pt: 'k3s com a API em azul e verde e deploy pelo GitHub Actions; se a IA falha numa ligação, ela cai na fila humana',
        en: 'k3s with a blue-green API, deployed through GitHub Actions; if the AI fails on a call, it falls back to the human queue',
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
    width: 900,
    height: 420,
    title: {
      pt: 'Arquitetura da OiThaísa (visão simplificada)',
      en: 'OiThaísa architecture (simplified view)',
    },
    summary: {
      pt: 'Tudo roda em k3s. WhatsApp, Instagram, TikTok, e-mail e RCS entram pelo túnel, que entrega o site e a API em Go. A API existe em duas cores: uma ativa e outra de reserva, para trocar de versão sem parar. Ela grava no Postgres compartilhado, com tenant por linha, ou no Postgres dedicado da empresa que tem banco próprio, e usa o Redis para o tempo real. As ligações chegam pelos Asterisk e o totem pelo WebRTC, os dois na camada de agentes de IA, que chama as ferramentas pela API. Cada conversa segue para o Quality IA.',
      en: 'Everything runs on k3s. WhatsApp, Instagram, TikTok, email and RCS come in through the tunnel, which serves the site and the Go API. The API exists in two colors: one live and one on standby, to switch versions without stopping. It writes to the shared Postgres, with row level tenancy, or to the dedicated Postgres of a company that has its own database, and uses Redis for realtime. Calls arrive through the Asterisk servers and the kiosk over WebRTC, both into the AI agent layer, which calls tools through the API. Every conversation goes on to Quality IA.',
    },
    groups: [{ id: 'cluster', label: { pt: 'cluster k3s · produção', en: 'k3s cluster · production' }, x: 134, y: 8, w: 640, h: 404 }],
    nodes: [
      { id: 'msgs', label: { pt: 'Mensagens', en: 'Messages' }, detail: same('WhatsApp · IG'), kind: 'actor', x: 4, y: 130, w: 108, h: 56 },
      { id: 'phone', label: { pt: 'Telefone', en: 'Phone' }, detail: same('SIP'), kind: 'actor', x: 4, y: 270, w: 108, h: 56 },
      { id: 'kiosk', label: { pt: 'Totem', en: 'Kiosk' }, detail: same('WebRTC'), kind: 'actor', x: 4, y: 346, w: 108, h: 52 },
      { id: 'edge', label: { pt: 'Entrada', en: 'Ingress' }, detail: { pt: 'túnel · 2 pods', en: 'tunnel · 2 pods' }, kind: 'service', x: 152, y: 130, w: 116, h: 56 },
      { id: 'pbx', label: same('Asterisk'), detail: { pt: '2 servidores', en: '2 servers' }, kind: 'service', x: 152, y: 270, w: 116, h: 56 },
      { id: 'web', label: same('Web'), detail: same('React · 2 pods'), kind: 'service', x: 312, y: 36, w: 122, h: 52 },
      { id: 'blue', label: same('API Go'), detail: { pt: 'azul · ativa', en: 'blue · live' }, kind: 'service', x: 312, y: 122, w: 122, h: 72, mine: true },
      { id: 'green', label: same('API Go'), detail: { pt: 'verde · reserva', en: 'green · standby' }, kind: 'external', x: 312, y: 224, w: 122, h: 50 },
      { id: 'agents', label: { pt: 'Agentes\nde IA', en: 'AI\nagents' }, detail: same('Python · Pipecat'), kind: 'ai', x: 490, y: 270, w: 124, h: 100, mine: true },
      { id: 'pg', label: same('Postgres'), detail: { pt: 'compartilhado · RLS', en: 'shared · RLS' }, kind: 'data', x: 616, y: 44, w: 142, h: 56 },
      { id: 'own', label: same('Postgres'), detail: { pt: 'dedicado · 1 empresa', en: 'dedicated · 1 company' }, kind: 'data', x: 616, y: 126, w: 142, h: 56 },
      { id: 'redis', label: same('Redis'), detail: { pt: 'tempo real', en: 'realtime' }, kind: 'data', x: 616, y: 208, w: 142, h: 52 },
      { id: 'quality', label: same('Quality IA'), detail: { pt: 'nota', en: 'scoring' }, kind: 'external', x: 796, y: 182, w: 100, h: 56 },
    ],
    edges: [
      { from: 'msgs', to: 'edge' },
      { from: 'phone', to: 'pbx' },
      { from: 'kiosk', to: 'agents' },
      { from: 'edge', to: 'web' },
      { from: 'edge', to: 'blue' },
      { from: 'edge', to: 'green', dashed: true },
      { from: 'pbx', to: 'agents', both: true },
      { from: 'blue', to: 'agents', both: true },
      { from: 'blue', to: 'pg' },
      { from: 'blue', to: 'own' },
      { from: 'blue', to: 'redis', both: true },
      { from: 'cluster', to: 'quality', dashed: true },
    ],
    tall: {
      width: 384,
      height: 506,
      at: {
        msgs: [10, 6, 98, 48],
        kiosk: [122, 6, 96, 48],
        phone: [264, 6, 106, 48],
        cluster: [2, 80, 380, 344],
        edge: [10, 100, 98, 50],
        web: [118, 100, 92, 50],
        pbx: [264, 100, 106, 50],
        green: [118, 172, 98, 50],
        blue: [10, 196, 98, 70],
        agents: [254, 200, 116, 100],
        redis: [8, 336, 84, 50],
        pg: [98, 336, 134, 50],
        own: [238, 336, 140, 50],
        quality: [142, 452, 100, 48],
      },
    },
  },
}
