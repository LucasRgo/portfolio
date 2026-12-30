import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { Providers } from '@/Providers'
import { Terminal } from './Terminal'

function Where() {
  const { pathname, hash } = useLocation()
  return <p data-testid="where">{pathname + hash}</p>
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
    // neofetch: no hero só os dados (a foto fica fora do terminal)
    expect(within(log).queryByRole('img')).not.toBeInTheDocument()
    expect(within(log).getByText('voice agents · tools · evals')).toBeInTheDocument()
    // cat mission.txt: banner em ASCII com a frase inteira para leitor de tela
    expect(within(log).getByText('AI agents that actually do the work.')).toBeInTheDocument()
    // ls: blocos que rodam comandos
    expect(within(log).getByRole('button', { name: /agents\/.*in production/ })).toBeInTheDocument()
  })

  it('os blocos do ls rodam o comando', async () => {
    const user = setup()
    const log = screen.getByRole('log')
    await user.click(within(log).getByRole('button', { name: /resume\.pdf/ }))
    expect(within(log).getAllByText('resume').length).toBeGreaterThan(0)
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
    expect(screen.getByTestId('where')).toHaveTextContent('/projects#audit')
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

  it('Tab completa o comando e lista as opções quando há várias', async () => {
    const user = setup()
    const input = screen.getByLabelText(/type a terminal command/i)
    await user.type(input, 'neo')
    await user.keyboard('{Tab}')
    expect(input).toHaveValue('neofetch ')
    await user.clear(input)
    await user.type(input, 'hi')
    await user.keyboard('{Tab}')
    expect(screen.getByTestId('completions')).toHaveTextContent('hire')
    expect(screen.getByTestId('completions')).toHaveTextContent('history')
  })

  it('history lembra o que foi digitado, mesmo depois de outros comandos', async () => {
    const user = setup()
    const input = screen.getByLabelText(/type a terminal command/i)
    await user.type(input, 'whoami{Enter}')
    await user.type(input, 'history{Enter}')
    await user.type(input, 'ls{Enter}')
    const log = screen.getByRole('log')
    expect(log.textContent).toMatch(/history\s+1\s+whoami/)
  })
})

