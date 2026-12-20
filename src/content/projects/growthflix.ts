import { fill } from '../placeholder'
import { same, type Project } from '../types'

export const growthflix: Project = {
  slug: 'growthflix',
  name: same('Growthflix'),
  org: same('Growth Solutions'),
  category: same(fill('categoria da Growthflix')),
  summary: same(fill('o que é a Growthflix e qual problema resolve')),
  role: {
    pt: 'Construí a plataforma sozinho, em cerca de um mês.',
    en: 'I built the platform solo in about a month.',
  },
  facts: [
    { label: { pt: 'prazo', en: 'timeline' }, value: { pt: 'cerca de um mês, sozinho', en: 'about one month, solo' } },
    { label: { pt: 'resultado', en: 'outcome' }, value: same(fill('resultado da Growthflix')) },
  ],
  stack: [fill('stack da Growthflix')],
  confidential: true,
}
