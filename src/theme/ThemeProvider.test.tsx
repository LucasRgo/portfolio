import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { LocaleProvider } from '../i18n/LocaleProvider'
import { ThemeProvider } from './ThemeProvider'
import { ThemePicker } from './ThemePicker'
import { THEME_STORAGE_KEY, resolveInitialTheme } from './themes'

describe('resolveInitialTheme', () => {
  it('usa o tema salvo quando valido', () => {
    expect(resolveInitialTheme('nord')).toBe('nord')
  })
  it('cai no Sommelier quando o valor e invalido', () => {
    expect(resolveInitialTheme('solarized-light')).toBe('sommelier')
    expect(resolveInitialTheme(null)).toBe('sommelier')
  })
})

describe('ThemeProvider + ThemePicker', () => {
  it('aplica o tema no html e persiste a escolha', async () => {
    const user = userEvent.setup()
    render(
      <LocaleProvider initialLocale="en">
        <ThemeProvider initialTheme="sommelier">
          <ThemePicker />
        </ThemeProvider>
      </LocaleProvider>,
    )
    expect(document.documentElement.dataset.theme).toBe('sommelier')

    await user.selectOptions(screen.getByLabelText(/theme/i), 'tokyo-night')

    expect(document.documentElement.dataset.theme).toBe('tokyo-night')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('tokyo-night')
  })
})
