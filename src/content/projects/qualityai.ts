import { fill } from '../placeholder'
import { same, type Project } from '../types'

export const qualityai: Project = {
  slug: 'qualityai',
  name: same('QualityAI'),
  org: same('Growth Solutions'),
  category: { pt: 'SaaS de análise de atendimentos com IA', en: 'AI SaaS for customer service analysis' },
  summary: {
    pt: 'SaaS que analisa atendimentos com IA, alimentado pela OiThaísa. Construído em cerca de um mês, em dupla.',
    en: 'SaaS that analyzes customer service conversations with AI, fed by OiThaísa. Built in about a month by a team of two.',
  },
  role: {
    pt: 'Arquitetura, modelagem de domínio e backend, incluindo o motor de análises.',
    en: 'Architecture, domain modeling and backend, including the analysis engine.',
  },
  facts: [
    {
      label: { pt: 'prazo', en: 'timeline' },
      value: { pt: 'cerca de um mês, em dupla', en: 'about one month, two engineers' },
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
  ],
  stack: [fill('stack do QualityAI')],
  confidential: true,
}
