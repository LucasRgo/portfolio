import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { LocaleContext, type LocaleContextValue } from './LocaleContext'
import { STORAGE_KEY, htmlLang, type L10n, type Locale } from './locale'
import { ui } from './ui'

interface Props {
  initialLocale: Locale
  children: ReactNode
}

export function LocaleProvider({ initialLocale, children }: Props) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale)

  useEffect(() => {
    document.documentElement.lang = htmlLang(locale)
  }, [locale])

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Sem persistencia (modo privado); a troca continua valendo na sessao.
    }
  }, [])

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      setLocale,
      t: ui[locale],
      l: <T,>(v: L10n<T>) => v[locale],
    }),
    [locale, setLocale],
  )

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}
