import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { Providers } from '@/Providers'
import { Terminal } from './Terminal'

function Where() {
  const { pathname } = useLocation()
  return <p data-testid="where">{pathname}</p>
}

function setup(locale: 'pt' | 'en' = 'en') {
  const user = userEvent.setup()
  render(
    <Providers locale={locale} theme="sommelier">
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<Terminal />} />
          <Route path="*" element={<Where />} />
        </Routes>
      </MemoryRouter>
    </Providers>,
  )
  return user
}

describe('<Terminal />', () => {
  it('com movimento reduzido mostra o roteiro inteiro sem animação', () => {
    setup()
    const log = screen.getByRole('log')
    expect(within(log).getByText('lucas r. goveia')).toBeInTheDocument()
    expect(within(log).getByRole('link', { name: 'oithaisa/' })).toHaveAttribute('href', '/projects/oithaisa')
    expect(within(log).getByText('# OiThaísa')).toBeInTheDocument()
  })

  it('executa o comando digitado ao apertar Enter', async () => {
    const user = setup()
    const input = screen.getByLabelText(/type a terminal command/i)
    await user.type(input, 'help{Enter}')
    expect(screen.getByText('available commands:')).toBeInTheDocument()
    expect(input).toHaveValue('')
  })

  it('open <slug> navega para a página do case', async () => {
    const user = setup()
    await user.type(screen.getByLabelText(/type a terminal command/i), 'open audit{Enter}')
    expect(screen.getByTestId('where')).toHaveTextContent('/projects/audit')
  })

  it('os atalhos rodam comandos com um clique', async () => {
    const user = setup()
    await user.click(within(screen.getByRole('group', { name: /suggested commands/i })).getByRole('button', { name: 'help' }))
    expect(screen.getByText('available commands:')).toBeInTheDocument()
  })

  it('seta para cima recupera o último comando', async () => {
    const user = setup()
    const input = screen.getByLabelText(/type a terminal command/i)
    await user.type(input, 'whoami{Enter}')
    await user.keyboard('{ArrowUp}')
    expect(input).toHaveValue('whoami')
  })

  it('lang pt troca o idioma do terminal inteiro', async () => {
    const user = setup('en')
    await user.type(screen.getByLabelText(/type a terminal command/i), 'lang pt{Enter}')
    expect(screen.getByLabelText(/digite um comando/i)).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('pt-BR')
  })

  it('clear limpa a saída', async () => {
    const user = setup()
    await user.type(screen.getByLabelText(/type a terminal command/i), 'clear{Enter}')
    expect(within(screen.getByRole('log')).queryByText('lucas r. goveia')).not.toBeInTheDocument()
  })
})
