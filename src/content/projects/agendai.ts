import { same, type Project } from '../types'

export const agendai: Project = {
  slug: 'agendai',
  name: same('AgendAI'),
  org: { pt: 'Projeto próprio', en: 'Own product' },
  category: { pt: 'SaaS multitenant com agente de IA no WhatsApp', en: 'Multitenant SaaS with an AI agent on WhatsApp' },
  status: { tone: 'live', label: { pt: 'em produção com clientes', en: 'in production with customers' } },
  summary: {
    pt: 'SaaS multitenant para salões e barbearias. Um agente de IA no WhatsApp agenda em linguagem natural, com pagamentos recorrentes e dashboard financeiro.',
    en: 'Multitenant SaaS for salons and barbershops. An AI agent on WhatsApp books appointments in natural language, with recurring payments and a financial dashboard.',
  },
  role: { pt: 'Produto inteiro, do domínio ao deploy.', en: 'The whole product, from domain to deploy.' },
  highlights: [
    { pt: 'agente de IA no WhatsApp', en: 'AI agent on WhatsApp' },
    { pt: 'pagamentos recorrentes', en: 'recurring payments' },
    { pt: 'isolamento multitenant', en: 'multitenant isolation' },
  ],
  stack: ['Django', 'HTMX', 'Docker', 'Redis'],
  illustration: 'booking',
  media: {
    kind: 'youtube',
    id: 'cIUXZlHVqK0',
    poster: '/img/projects/agendai.webp',
    alt: { pt: 'Dashboard do AgendAI', en: 'AgendAI dashboard' },
  },
}
