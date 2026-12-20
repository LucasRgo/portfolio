import type { ReactNode } from 'react'
import { LocaleProvider } from '@/i18n/LocaleProvider'
import type { Locale } from '@/i18n/locale'
import { ThemeProvider } from '@/theme/ThemeProvider'
import type { ThemeId } from '@/theme/themes'

export function Providers({ locale, theme, children }: { locale: Locale; theme: ThemeId; children: ReactNode }) {
  return (
    <LocaleProvider initialLocale={locale}>
      <ThemeProvider initialTheme={theme}>{children}</ThemeProvider>
    </LocaleProvider>
  )
}
