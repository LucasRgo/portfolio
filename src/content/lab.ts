import { fill } from './placeholder'
import { same, type LabEntry } from './types'

export const lab: LabEntry[] = [
  {
    slug: 'tddorchestrator',
    name: { pt: 'Orquestrador TDD', en: 'TDD orchestrator' },
    summary: {
      pt: 'Orquestrador no Claude Code com subagents red, green e refactor: um escreve o teste que falha, outro implementa o mínimo, outro refatora.',
      en: 'Claude Code orchestrator with red, green and refactor subagents: one writes the failing test, one implements the minimum, one refactors.',
    },
    stack: ['Claude Code', 'subagents', 'TDD'],
  },
  {
    slug: 'financelab',
    name: same('Finance lab'),
    summary: {
      pt: 'Stack local e privada para análise de gastos.',
      en: 'Local, private stack for spending analysis.',
    },
    stack: ['Firefly III', 'Postgres', 'Grafana'],
  },
  {
    slug: 'kelly',
    name: { pt: 'Alocação de capital com Kelly', en: 'Kelly capital allocation' },
    summary: {
      pt: 'Algoritmo de alocação de capital baseado no Critério de Kelly, documentado em whitepaper.',
      en: 'Capital allocation algorithm based on the Kelly Criterion, documented in a whitepaper.',
    },
    stack: [],
  },
  {
    slug: 'sommelier',
    name: same('Sommelier de Código'),
    summary: { pt: 'Conteúdo técnico em vídeo.', en: 'Technical content on video.' },
    stack: [],
    href: fill('link do Sommelier de Código'),
  },
]
