import type { L10n } from './types'

export const profile = {
  name: 'Lucas R. Goveia',
  role: { pt: 'Engenheiro de IA', en: 'AI Engineer' } satisfies L10n,
  company: 'Solidy Benefícios / Growth Solutions',
  since: { pt: 'desde mai 2026', en: 'since May 2026' } satisfies L10n,
  location: { pt: 'Goiânia, Goiás, Brasil', en: 'Goiânia, Goiás, Brazil' } satisfies L10n,
  timezone: { pt: 'horário de Brasília', en: 'Brasília time (BRT)' } satisfies L10n,
  positioning: {
    pt: 'Construo agentes de IA que trabalham de verdade: atendem por voz e WhatsApp, chamam ferramentas e passam por evals antes do deploy.',
    en: 'I build AI agents that actually do the work: they answer by voice and WhatsApp, call tools and pass evals before every deploy.',
  } satisfies L10n,
  intro: {
    pt: 'Do domínio ao deploy: agentes em Python, backend em Go, frontend em React e k3s em produção.',
    en: 'From domain to deploy: agents in Python, backends in Go, React frontends and k3s in production.',
  } satisfies L10n,
  /** Fecha o banner AI AGENTS do `cat mission.txt` no hero. */
  mission: { pt: 'que trabalham de verdade.', en: 'that actually do the work.' } satisfies L10n,
  /** Saida do comando whoami no terminal do hero. */
  whoami: {
    pt: [
      'lucas r. goveia',
      'engenheiro de ia na solidy benefícios / growth solutions',
      'do domínio ao deploy: python, go, react, k3s',
      'terminal + agentes de ia na implementação, guiados por tdd.',
    ],
    en: [
      'lucas r. goveia',
      'ai engineer at solidy benefícios / growth solutions',
      'domain to deploy: python, go, react, k3s',
      'terminal + ai agents for implementation, driven by tdd.',
    ],
  } satisfies L10n<string[]>,
  photo: {
    src: '/img/lucas-800.webp',
    srcSet: '/img/lucas-480.webp 480w, /img/lucas-800.webp 800w, /img/lucas-1200.webp 1200w',
    width: 1200,
    height: 1500,
  },
}
