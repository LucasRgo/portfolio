import { same, type Project } from '../types'

export const growthflix: Project = {
  slug: 'growthflix',
  name: same('Growthflix'),
  org: same('Growth Solutions'),
  category: { pt: 'Plataforma de treinamento B2B multitenant', en: 'Multitenant B2B training platform' },
  summary: {
    pt: 'Plataforma de treinamento corporativo com subdomínio por empresa, aulas em vídeo, certificados em PDF e funil de recrutamento. Reescrita do legado em Node e MySQL para um monolito modular em Django.',
    en: 'Corporate training platform with a subdomain per company, video lessons, PDF certificates and a recruiting funnel. A rewrite of the Node and MySQL legacy into a modular Django monolith.',
  },
  role: {
    pt: 'Construí a plataforma sozinho, do zero à produção.',
    en: 'I built the platform solo, from zero to production.',
  },
  facts: [
    {
      label: { pt: 'arquitetura', en: 'architecture' },
      value: {
        pt: 'o core nunca importa um módulo; integrações ficam atrás de portas e adapters, e trocar de fornecedor é escrever um adapter novo',
        en: 'the core never imports a module; integrations sit behind ports and adapters, so switching vendors means writing a new adapter',
      },
    },
    {
      label: { pt: 'integridade', en: 'integrity' },
      value: {
        pt: 'toda unicidade do negócio vira constraint no Postgres, e fluxos com efeito colateral são atômicos ou idempotentes',
        en: 'every uniqueness rule becomes a Postgres constraint, and side effecting flows are atomic or idempotent',
      },
    },
    { label: { pt: 'resultado', en: 'outcome' }, value: { pt: '13,8 mil usuários cadastrados e, em menos de 4 meses no ar, mais de 2 mil novos consultores formados', en: '13,800 registered users and, in under 4 months live, over 2,000 new consultants trained' } },
  ],
  highlights: [
    { pt: 'monolito modular', en: 'modular monolith' },
    { pt: 'portas e adapters', en: 'ports and adapters' },
    { pt: 'tenant por subdomínio', en: 'tenant per subdomain' },
    { pt: 'certificados em job Celery', en: 'certificates in a Celery job' },
    { pt: 'vídeo privado com controle de acesso', en: 'private video with access control' },
    { pt: 'gateway de WhatsApp', en: 'WhatsApp gateway' },
  ],
  stack: ['Django', 'DRF', 'React', 'PostgreSQL', 'Celery', 'Redis', 'WeasyPrint', 'Baileys', 'nginx', 'Docker'],
  stats: [
    { value: 2, suffix: 'k+', label: { pt: 'consultores formados em menos de 4 meses', en: 'consultants trained in under 4 months' } },
    { value: 1, label: { pt: 'engenheiro', en: 'engineer' } },
  ],
  illustration: 'growthflix',
  confidential: true,
  diagram: {
    width: 700,
    height: 330,
    title: { pt: 'Arquitetura da Growthflix (visão simplificada)', en: 'Growthflix architecture (simplified view)' },
    summary: {
      pt: 'Cada empresa acessa pelo próprio subdomínio. O nginx entrega a SPA em React e encaminha a API para o Django. No Django, o core (tenants, identidade e acesso) não conhece os módulos (aprendizado, recrutamento, catálogo), que falam com o mundo por portas: vídeo, arquivos e WhatsApp. Um worker Celery gera os certificados em PDF. Postgres guarda os dados com tenant em toda tabela e Redis cuida de cache e filas.',
      en: 'Each company comes in through its own subdomain. nginx serves the React SPA and forwards the API to Django. Inside Django, the core (tenants, identity and access) does not know the modules (learning, recruiting, catalog), which reach the outside world through ports: video, files and WhatsApp. A Celery worker renders PDF certificates. Postgres stores data with a tenant on every table and Redis handles cache and queues.',
    },
    groups: [{ id: 'django', label: same('Django · DRF'), x: 196, y: 8, w: 300, h: 230 }],
    nodes: [
      { id: 'tenant', label: same('*.tenant'), detail: { pt: 'subdomínio', en: 'subdomain' }, kind: 'actor', x: 8, y: 40, w: 100, h: 56 },
      { id: 'nginx', label: same('nginx'), detail: same('SPA React'), kind: 'service', x: 8, y: 156, w: 100, h: 56 },
      { id: 'core', label: same('core'), detail: { pt: 'tenant · acesso', en: 'tenant · access' }, kind: 'service', x: 214, y: 40, w: 120, h: 64 },
      {
        id: 'modules',
        label: { pt: 'módulos', en: 'modules' },
        detail: { pt: 'aulas · recrutamento', en: 'lessons · recruiting' },
        kind: 'ai',
        x: 214,
        y: 148,
        w: 120,
        h: 72,
      },
      { id: 'ports', label: { pt: 'portas', en: 'ports' }, detail: same('adapters'), kind: 'queue', x: 360, y: 100, w: 118, h: 64 },
      { id: 'video', label: { pt: 'vídeo', en: 'video' }, detail: same('Stream · YouTube'), kind: 'external', x: 560, y: 16, w: 132, h: 52 },
      { id: 'files', label: same('S3'), detail: { pt: 'PDFs privados', en: 'private PDFs' }, kind: 'external', x: 560, y: 106, w: 132, h: 52 },
      { id: 'whatsapp', label: same('WhatsApp'), detail: same('gateway'), kind: 'external', x: 560, y: 196, w: 132, h: 52 },
      { id: 'worker', label: same('Celery'), detail: { pt: 'certificados', en: 'certificates' }, kind: 'queue', x: 214, y: 262, w: 120, h: 56 },
      { id: 'postgres', label: same('Postgres'), detail: { pt: 'tenant_id em tudo', en: 'tenant_id everywhere' }, kind: 'data', x: 360, y: 262, w: 136, h: 56 },
      { id: 'redis', label: same('Redis'), kind: 'data', x: 8, y: 262, w: 100, h: 56 },
    ],
    edges: [
      { from: 'tenant', to: 'nginx' },
      { from: 'nginx', to: 'core' },
      { from: 'modules', to: 'core' },
      { from: 'modules', to: 'ports' },
      { from: 'ports', to: 'video' },
      { from: 'ports', to: 'files' },
      { from: 'ports', to: 'whatsapp' },
      { from: 'modules', to: 'worker' },
      { from: 'django', to: 'postgres', dashed: true },
      { from: 'worker', to: 'redis', dashed: true },
    ],
  },
}
