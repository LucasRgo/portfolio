import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { LanguageSwitcher } from './LanguageSwitcher'
import { LocaleProvider } from './LocaleProvider'
import { STORAGE_KEY } from './locale'
import { useLocale } from './useLocale'

function Probe() {
  const { t, l } = useLocale()
  return (
    <div>
      <p data-testid="ui">{t.nav.projects}</p>
      <p data-testid="content">{l({ pt: 'Ola', en: 'Hello' })}</p>
    </div>
  )
}

describe('LocaleProvider', () => {
  it('renderiza no idioma inicial e sincroniza o atributo lang', () => {
    render(
      <LocaleProvider initialLocale="pt">
        <Probe />
      </LocaleProvider>,
    )
    expect(screen.getByTestId('content')).toHaveTextContent('Ola')
    expect(document.documentElement.lang).toBe('pt-BR')
  })

  it('troca de idioma pelo seletor e persiste a escolha', async () => {
    const user = userEvent.setup()
    render(
      <LocaleProvider initialLocale="pt">
        <LanguageSwitcher />
        <Probe />
      </LocaleProvider>,
    )

    const en = screen.getByRole('button', { name: /english/i })
    const pt = screen.getByRole('button', { name: /portugu/i })
    expect(pt).toHaveAttribute('aria-pressed', 'true')
    expect(en).toHaveAttribute('aria-pressed', 'false')

    await user.click(en)

    expect(screen.getByTestId('content')).toHaveTextContent('Hello')
    expect(en).toHaveAttribute('aria-pressed', 'true')
    expect(localStorage.getItem(STORAGE_KEY)).toBe('en')
    expect(document.documentElement.lang).toBe('en')
  })

  it('o dicionario de interface muda junto com o idioma', async () => {
    const user = userEvent.setup()
    render(
      <LocaleProvider initialLocale="en">
        <LanguageSwitcher />
        <Probe />
      </LocaleProvider>,
    )
    const before = screen.getByTestId('ui').textContent
    await user.click(screen.getByRole('button', { name: /portugu/i }))
    expect(screen.getByTestId('ui').textContent).not.toBe(before)
  })
})
