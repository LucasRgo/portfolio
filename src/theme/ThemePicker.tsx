import { useId, useRef } from 'react'
import { useLocale } from '../i18n/useLocale'
import { THEMES, isThemeId } from './themes'
import { useTheme } from './useTheme'

export function ThemePicker({ className = '' }: { className?: string }) {
  const { theme, setTheme } = useTheme()
  const { t } = useLocale()
  const id = useId()
  const ref = useRef<HTMLSelectElement>(null)

  return (
    <div className={`relative flex items-center ${className}`}>
      <label htmlFor={id} className="sr-only">
        {t.theme.label}
      </label>
      <span aria-hidden="true" className="pointer-events-none absolute left-2 size-2.5 rounded-full bg-accent shadow-[0_0_8px_var(--accent)]" />
      <select
        ref={ref}
        id={id}
        value={theme}
        onChange={(e) => {
          if (!isThemeId(e.target.value)) return
          const box = ref.current?.getBoundingClientRect()
          setTheme(e.target.value, box ? { x: box.left + 12, y: box.top + box.height / 2 } : undefined)
        }}
        className="appearance-none rounded-md border border-line bg-surface py-1 pr-2 pl-6 font-mono text-xs text-muted transition-colors hover:border-accent/60 hover:text-fg"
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
