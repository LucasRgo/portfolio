import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from '@/test/render'
import { ACHIEVEMENTS_KEY } from './achievements'

describe('efeitos globais', () => {
  it('` abre o terminal flutuante em qualquer página, e Esc fecha', async () => {
    const user = userEvent.setup()
    renderApp('/resume', 'en')
    expect(screen.queryByRole('region', { name: 'Floating terminal' })).not.toBeInTheDocument()
    fireEvent.keyDown(window, { key: '`', code: 'Backquote' })
    // O terminal vem à parte: na primeira vez, espera ele chegar.
    const dock = await screen.findByRole('region', { name: 'Floating terminal' }, { timeout: 5000 })
    const input = within(dock).getByLabelText('Type a terminal command')
    await waitFor(() => expect(input).toHaveFocus())
    await user.type(input, 'whoami{Enter}')
    expect(within(dock).getByText('lucas r. goveia')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await act(() => new Promise((r) => setTimeout(r, 400)))
    expect(screen.queryByRole('region', { name: 'Floating terminal' })).not.toBeInTheDocument()
  })

  it('o botão >_ do cabeçalho abre o terminal', async () => {
    const user = userEvent.setup()
    renderApp('/v/classica', 'pt')
    await user.click(screen.getByRole('button', { name: 'Abrir o terminal' }))
    expect(await screen.findByRole('region', { name: 'Terminal flutuante' }, { timeout: 5000 })).toBeInTheDocument()
  })

  it('destravar uma conquista mostra um toast e salva no navegador', async () => {
    const user = userEvent.setup()
    renderApp('/v/classica', 'en')
    await user.type(screen.getByLabelText('Type a terminal command'), 'sudo su{Enter}')
    const toasts = screen.getByRole('status', { name: 'Notifications' })
    expect(within(toasts).getByText(/Almost root/)).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(ACHIEVEMENTS_KEY) ?? '[]')).toEqual(expect.arrayContaining(['hello', 'root']))
  })

  it('trocar o tema pelo terminal destrava a conquista de tema', async () => {
    const user = userEvent.setup()
    renderApp('/v/classica', 'en')
    await user.type(screen.getByLabelText('Type a terminal command'), 'theme nord{Enter}')
    expect(document.documentElement.dataset.theme).toBe('nord')
    expect(within(screen.getByRole('status', { name: 'Notifications' })).getByText(/Ricer/)).toBeInTheDocument()
  })

  it('ler três cases destrava o Explorador', () => {
    for (const slug of ['oithaisa', 'qualityai', 'audit']) {
      const { unmount } = renderApp(`/projects/${slug}`, 'en')
      unmount()
    }
    expect(JSON.parse(localStorage.getItem(ACHIEVEMENTS_KEY) ?? '[]')).toContain('explorer')
  })
})
