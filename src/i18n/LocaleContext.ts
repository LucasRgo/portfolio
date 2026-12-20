import { createContext } from 'react'
import type { L10n, Locale } from './locale'
import type { UIStrings } from './ui'

export interface LocaleContextValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  /** Dicionario de interface do idioma atual. */
  t: UIStrings
  /** Escolhe a versao do idioma atual de um conteudo localizado. */
  l: <T>(value: L10n<T>) => T
}

export const LocaleContext = createContext<LocaleContextValue | null>(null)
