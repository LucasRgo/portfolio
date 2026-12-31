export const LOCALES = ['pt', 'en'] as const
export type Locale = (typeof LOCALES)[number]

/** Texto localizado. Todo conteudo editavel usa este formato: PT e EN lado a lado. */
export type L10n<T = string> = Record<Locale, T>

export const DEFAULT_LOCALE: Locale = 'en'
export const STORAGE_KEY = 'lrg.locale'

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value)
}

/** Primeiro idioma suportado na ordem de preferencia do navegador. */
export function detectLocale(languages: readonly string[] | undefined): Locale {
  for (const tag of languages ?? []) {
    const base = tag.toLowerCase().split(/[-_]/)[0]
    if (isLocale(base)) return base
  }
  return DEFAULT_LOCALE
}

export function resolveInitialLocale(input: {
  stored: string | null | undefined
  languages: readonly string[] | undefined
  /** Endereço em português: vale mais que o idioma do navegador, e menos que a escolha de quem lê. */
  portuguese?: boolean
}): Locale {
  if (isLocale(input.stored)) return input.stored
  return input.portuguese ? 'pt' : detectLocale(input.languages)
}

export function htmlLang(locale: Locale): string {
  return locale === 'pt' ? 'pt-BR' : 'en'
}

/** Leitura segura no navegador (localStorage pode estar bloqueado). */
export function readStoredLocale(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

export function browserLanguages(): readonly string[] {
  if (typeof navigator === 'undefined') return []
  return navigator.languages?.length ? navigator.languages : [navigator.language]
}
