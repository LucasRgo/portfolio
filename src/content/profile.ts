import type { L10n } from './types'

export const profile = {
  name: 'Lucas R. Goveia',
  role: { pt: 'Engenheiro de IA', en: 'AI Engineer' } satisfies L10n,
  company: 'Solidy Benefícios / Growth Solutions',
  since: { pt: 'desde mai 2026', en: 'since May 2026' } satisfies L10n,
  location: { pt: 'Goiânia, Goiás, Brasil', en: 'Goiânia, Goiás, Brazil' } satisfies L10n,
  timezone: { pt: 'horário de Brasília', en: 'Brasília time (BRT)' } satisfies L10n,
  positioning: {
    pt: 'Construo plataformas de IA que rodam em produção, com arquitetura que aguenta escala.',
    en: 'I build AI platforms that run in production, on architecture that holds up at scale.',
  } satisfies L10n,
  intro: {
    pt: 'Atuo do domínio ao deploy: modelagem de domínio, backend em Go, Python e Node, frontend em React, infraestrutura, cloud e segurança.',
    en: 'I work from domain to deploy: domain modeling, backends in Go, Python and Node, React frontends, infrastructure, cloud and security.',
  } satisfies L10n,
  /** Saida do comando whoami no terminal do hero. */
  whoami: {
    pt: [
      'lucas r. goveia',
      'engenheiro de ia na solidy benefícios / growth solutions',
      'do domínio ao deploy: go, python, node, react, kubernetes',
      'fedora + terminal. agentes de ia na implementação, guiados por tdd.',
    ],
    en: [
      'lucas r. goveia',
      'ai engineer at solidy benefícios / growth solutions',
      'domain to deploy: go, python, node, react, kubernetes',
      'fedora + terminal. ai agents for implementation, driven by tdd.',
    ],
  } satisfies L10n<string[]>,
  photo: {
    src: '/img/lucas-800.webp',
    srcSet: '/img/lucas-480.webp 480w, /img/lucas-800.webp 800w, /img/lucas-1200.webp 1200w',
    width: 1200,
    height: 1500,
  },
}
