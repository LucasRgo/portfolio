import { useId } from 'react'
import { useLocale } from '../i18n/useLocale'
import { THEMES, isThemeId } from './themes'
import { useTheme } from './useTheme'

export function ThemePicker({ className = '' }: { className?: string }) {
  const { theme, setTheme } = useTheme()
  const { t } = useLocale()
  const id = useId()

  return (
    <div className={`relative flex items-center ${className}`}>
      <label htmlFor={id} className="sr-only">
        {t.theme.label}
      </label>
      <span aria-hidden="true" className="pointer-events-none absolute left-2 size-2.5 rounded-full bg-accent" />
      <select
        id={id}
        value={theme}
        onChange={(e) => {
          if (isThemeId(e.target.value)) setTheme(e.target.value)
        }}
        className="appearance-none rounded-md border border-line bg-surface py-1 pr-2 pl-6 font-mono text-xs text-muted hover:text-fg"
      >
        {THEMES.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}
