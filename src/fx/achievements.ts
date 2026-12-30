import type { L10n } from '@/i18n/locale'

export const ACHIEVEMENTS = [
  { id: 'hello', name: { pt: 'Olá, terminal', en: 'Hello, terminal' }, hint: { pt: 'rodou o primeiro comando', en: 'ran a first command' } },
  { id: 'shortcut', name: { pt: 'Atalho de hacker', en: 'Hacker shortcut' }, hint: { pt: 'abriu o terminal com `', en: 'opened the terminal with `' } },
  { id: 'explorer', name: { pt: 'Explorador', en: 'Explorer' }, hint: { pt: 'leu 3 cases', en: 'read 3 case studies' } },
  { id: 'completionist', name: { pt: 'Leu tudo', en: 'Read it all' }, hint: { pt: 'leu todos os cases', en: 'read every case study' } },
  { id: 'themer', name: { pt: 'Ricer', en: 'Ricer' }, hint: { pt: 'trocou o tema', en: 'switched the theme' } },
  { id: 'polyglot', name: { pt: 'Poliglota', en: 'Polyglot' }, hint: { pt: 'trocou o idioma', en: 'switched the language' } },
  { id: 'ascii', name: { pt: 'Retrato em texto', en: 'Text portrait' }, hint: { pt: 'viu a foto em ASCII', en: 'saw the ASCII photo' } },
  { id: 'cinephile', name: { pt: 'Cinéfilo', en: 'Cinephile' }, hint: { pt: 'assistiu a uma demo', en: 'watched a demo' } },
  { id: 'neo', name: { pt: 'Neo', en: 'Neo' }, hint: { pt: 'entrou na Matrix', en: 'entered the Matrix' } },
  { id: 'konami', name: { pt: '↑↑↓↓←→←→BA', en: '↑↑↓↓←→←→BA' }, hint: { pt: 'digitou o código Konami', en: 'typed the Konami code' } },
  { id: 'choo', name: { pt: 'Piuí', en: 'Choo choo' }, hint: { pt: 'errou o ls de propósito', en: 'mistyped ls on purpose' } },
  { id: 'root', name: { pt: 'Quase root', en: 'Almost root' }, hint: { pt: 'tentou sudo', en: 'tried sudo' } },
  { id: 'reader', name: { pt: 'Recrutador atento', en: 'Thorough recruiter' }, hint: { pt: 'abriu o currículo', en: 'opened the resume' } },
  { id: 'contact', name: { pt: 'Bora conversar', en: 'Let’s talk' }, hint: { pt: 'copiou o email ou chamou no WhatsApp', en: 'copied the email or opened WhatsApp' } },
] as const satisfies ReadonlyArray<{ id: string; name: L10n; hint: L10n }>

export type AchievementId = (typeof ACHIEVEMENTS)[number]['id']

export const ACHIEVEMENTS_KEY = 'lrg.achievements'
export const CASES_KEY = 'lrg.cases'
/** Cases lidos para ganhar o Explorador. */
export const EXPLORER_GOAL = 3

export function isAchievementId(value: unknown): value is AchievementId {
  return typeof value === 'string' && ACHIEVEMENTS.some((a) => a.id === value)
}

/** Le a lista salva, descartando lixo (versao antiga, edicao manual). */
export function parseStored(raw: string | null | undefined): AchievementId[] {
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return [...new Set(parsed.filter(isAchievementId))]
  } catch {
    return []
  }
}

export function parseStringList(raw: string | null | undefined): string[] {
  if (!raw) return []
  try {
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? [...new Set(parsed.filter((v): v is string => typeof v === 'string'))] : []
  } catch {
    return []
  }
}

/** Barra estilo terminal: [######----]. */
export function progressBar(done: number, total: number, width = 20): string {
  const filled = total <= 0 ? 0 : Math.round((Math.min(done, total) / total) * width)
  return `[${'#'.repeat(filled)}${'-'.repeat(width - filled)}]`
}

/** Conquistas que a leitura de cases destrava, dado o conjunto lido e o total de cases. */
export function caseAchievements(read: number, total: number): AchievementId[] {
  const out: AchievementId[] = []
  if (read >= EXPLORER_GOAL) out.push('explorer')
  if (total > 0 && read >= total) out.push('completionist')
  return out
}
