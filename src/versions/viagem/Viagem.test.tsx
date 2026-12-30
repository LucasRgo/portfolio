import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { projects } from '@/content/projects'
import { renderApp } from '@/test/render'

describe('página principal', () => {
  it.each(['/', '/v/viagem'])('%s abre a viagem, com as seções que o terminal aponta', async (path) => {
    renderApp(path, 'pt')
    expect(await screen.findByRole('button', { name: 'Abrir o mapa' }, { timeout: 5000 })).toBeInTheDocument()
    for (const id of ['agents', 'sommelier', 'projects', 'contact']) {
      expect(document.getElementById(id), id).toBeInTheDocument()
    }
    expect(document.getElementById(`case-${projects[0]!.slug}`)).toBeInTheDocument()
  })

  it('todo planeta do mapa tem nome, e o idioma troca sem abrir nada', async () => {
    renderApp('/', 'pt')
    const map = await screen.findByRole('navigation', { name: 'Mapa da viagem' })
    // O robô e um botão para cada um dos seis planetas do sistema solar.
    expect(map.querySelectorAll('button')).toHaveLength(7)
    fireEvent.click(screen.getByRole('button', { name: 'English' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Code got cheap.')
  })

  it('a avaliação do cliente fica dentro do projeto dele', () => {
    renderApp('/projects/paraplace', 'pt')
    expect(screen.getByRole('region', { name: 'Avaliação do cliente' })).toHaveTextContent('Pedro Teixeira')
  })

  it('o case volta para o próprio projeto na viagem', () => {
    renderApp('/projects/audit', 'pt')
    expect(screen.getByRole('link', { name: 'Voltar à viagem' })).toHaveAttribute('href', '/#audit')
  })

  it('o final abre o WhatsApp só com o que a pessoa escreveu', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null)
    renderApp('/', 'pt')
    fireEvent.change(screen.getByRole('textbox', { name: 'Sua mensagem para o Lucas' }), { target: { value: 'Quero 2 & 3?' } })
    fireEvent.click(screen.getByRole('button', { name: 'enviar no WhatsApp' }))
    expect(new URL(String(open.mock.lastCall![0])).searchParams.get('text')).toBe('Quero 2 & 3?')
    open.mockRestore()
  })
})
