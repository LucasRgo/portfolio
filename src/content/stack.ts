import { freelance } from './freelance'
import { lab } from './lab'
import { projects } from './projects'
import { same, type StackGroup } from './types'

export const stackGroups: StackGroup[] = [
  {
    id: 'ai',
    label: { pt: 'IA e agentes', en: 'AI and agents' },
    items: ['OpenAI', 'Pipecat', 'LangChain', 'pgvector', 'faster-whisper', 'ONNX', 'Claude Code'],
  },
  {
    id: 'voice',
    label: { pt: 'voz e canais', en: 'voice and channels' },
    items: ['Asterisk', 'WebRTC', 'whatsmeow', 'Baileys', 'WebGL'],
  },
  {
    id: 'backend',
    label: same('backend'),
    items: ['Go', 'Python', 'Django', 'DRF', 'Flask', 'Celery', 'WebSockets', 'WeasyPrint', 'Stripe Connect'],
  },
  {
    id: 'frontend',
    label: same('frontend'),
    items: ['React', 'TypeScript', 'HTMX', 'Fabric.js', 'JavaScript'],
  },
  {
    id: 'data',
    label: { pt: 'dados', en: 'data' },
    items: ['PostgreSQL', 'MySQL', 'Redis', 'Grafana'],
  },
  {
    id: 'infra',
    label: { pt: 'infra e confiabilidade', en: 'infra and reliability' },
    items: ['k3s', 'Docker', 'nginx', 'GitHub Actions', 'pytest', 'Vitest', 'Dokploy', 'Percona Toolkit', 'XtraBackup'],
  },
]

const ALIASES: Record<string, string> = { postgres: 'postgresql' }
const norm = (s: string) => ALIASES[s.toLowerCase()] ?? s.toLowerCase()

/** Projetos (com case ou não) que usam a tecnologia, para destacar ao passar o mouse. */
export function usedBy(tech: string): Array<{ slug: string; name: string; case: boolean }> {
  const key = norm(tech)
  const fromProjects = projects
    .filter((p) => p.stack.some((s) => norm(s) === key))
    .map((p) => ({ slug: p.slug, name: p.name.en, case: true }))
  const fromSide = [...freelance, ...lab]
    .filter((p) => p.stack.some((s) => norm(s) === key))
    .map((p) => ({ slug: p.slug, name: p.name.en, case: false }))
  return [...fromProjects, ...fromSide]
}
