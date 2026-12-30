import { LOCALES, type Locale } from './locale'
import { useLocale } from './useLocale'

const NAMES: Record<Locale, string> = { pt: 'Português', en: 'English' }

export function LanguageSwitcher({ className = '' }: { className?: string }) {
  const { locale, setLocale, t } = useLocale()

  return (
    <div role="group" aria-label={t.language.label} className={`flex items-center rounded-md border border-line p-0.5 font-mono text-xs ${className}`}>
      {LOCALES.map((code) => {
        const active = code === locale
        return (
          <button
            key={code}
            type="button"
            lang={code === 'pt' ? 'pt-BR' : 'en'}
            aria-label={`${code.toUpperCase()}, ${NAMES[code]}`}
            aria-pressed={active}
            onClick={() => setLocale(code)}
            className={`rounded px-2 py-1 uppercase transition-colors ${
              active ? 'bg-accent text-accent-fg' : 'text-muted hover:text-fg'
            }`}
          >
            {code}
          </button>
        )
      })}
    </div>
  )
}
