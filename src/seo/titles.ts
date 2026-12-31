import type { SLUGS } from '@/content/slugs'
import type { L10n } from '@/i18n/locale'

export type PageId = 'home' | 'about' | 'projects' | 'resume' | (typeof SLUGS)[number]

const ME = 'Lucas R. Goveia'
const by = (pt: string, en: string): L10n => ({ pt: `${pt} · ${ME}`, en: `${en} · ${ME}` })

/** O título de cada página na aba e no buscador. Usado também pelo pós build, que o escreve no HTML. */
export const titles: Record<PageId, L10n> = {
  home: { pt: `${ME} · Engenheiro de IA | Agentes de IA, Go e Python`, en: `${ME} · AI Engineer | AI Agents, Go & Python` },
  about: by('Desenvolvedor de agentes de IA e backend', 'AI agent developer & LLM engineer'),
  projects: by('Projetos de IA e backend em produção', 'AI and backend projects in production'),
  resume: by('Currículo de engenheiro de IA e backend', 'AI engineer & backend developer resume'),
  oithaisa: by('OiThaísa: agentes de IA por voz e WhatsApp', 'OiThaísa: AI voice and WhatsApp agents'),
  qualityai: by('Quality IA: LLM que avalia atendimentos', 'Quality IA: LLM judge for customer service'),
  growthflix: by('Growthflix: treinamento B2B em Django', 'Growthflix: B2B training platform in Django'),
  audit: by('Auditoria de sistemas, CI/CD e MySQL', 'Systems audit, CI/CD and MySQL migration'),
  agendai: by('AgendAI: agendamento por IA no WhatsApp', 'AgendAI: AI scheduling agent on WhatsApp'),
  detection: by('Detecção de objetos com ONNX e React', 'Real time object detection with ONNX'),
  paraplace: by('ParaPlace: marketplace com Stripe Connect', 'ParaPlace: marketplace with Stripe Connect'),
}
