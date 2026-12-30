import { same, type Project } from '../types'

const shot = (n: number) => ({
  src: `/img/projects/paraplace-${n}.webp`,
  alt: { pt: `Tela ${n} do ParaPlace`, en: `ParaPlace screen ${n}` },
})

export const paraplace: Project = {
  slug: 'paraplace',
  name: same('ParaPlace'),
  org: { pt: 'Cliente via Workana', en: 'Client via Workana' },
  category: { pt: 'Marketplace de nicho', en: 'Niche marketplace' },
  summary: {
    pt: 'Marketplace de parapentes com vários vendedores, Stripe Connect com split payment e chat em tempo real com WebSockets.',
    en: 'Paragliding marketplace with multiple sellers, Stripe Connect split payments and real time chat over WebSockets.',
  },
  role: { pt: 'Desenvolvimento full stack e deploy.', en: 'Full stack development and deployment.' },
  highlights: [
    { pt: 'Stripe Connect com split payment', en: 'Stripe Connect with split payments' },
    { pt: 'chat em tempo real', en: 'real time chat' },
  ],
  stack: ['Django', 'Docker', 'Stripe Connect', 'WebSockets', 'Redis'],
  media: { kind: 'gallery', images: [1, 2, 3, 4, 5].map(shot) },
}
