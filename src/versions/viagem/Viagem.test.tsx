import { fireEvent, screen, waitFor } from '@testing-library/react'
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
    // Os projetos chegam depois da abertura.
    await waitFor(() => expect(document.getElementById(`case-${projects[0]!.slug}`)).toBeInTheDocument(), { timeout: 5000 })
  })

  it('todo planeta do mapa tem nome, e o idioma troca sem abrir nada', async () => {
    renderApp('/', 'pt')
    const map = await screen.findByRole('navigation', { name: 'Mapa da viagem' })
    // O robô e um botão para cada um dos seis planetas do sistema solar.
    expect(map.querySelectorAll('button')).toHaveLength(7)
    fireEvent.click(screen.getByRole('button', { name: 'EN, English' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Code got cheap.')
  })

  it('a avaliação do cliente fica dentro do projeto dele', () => {
    renderApp('/projects#paraplace', 'pt')
    expect(screen.getByRole('region', { name: 'Avaliação do cliente' })).toHaveTextContent('Pedro Teixeira')
  })

  it('o case volta para o próprio projeto na viagem', () => {
    renderApp('/projects#audit', 'pt')
    expect(screen.getByRole('link', { name: 'Voltar à viagem' })).toHaveAttribute('href', '/#audit')
  })

  it('só o link que sai do site abre em nova guia; o case abre na mesma', async () => {
    renderApp('/#projects', 'pt')
    await screen.findByRole('link', { name: /^Abrir o case/ }, { timeout: 5000 })
    const links = screen.getAllByRole('link')
    expect(links.length).toBeGreaterThan(5)
    for (const link of links) {
      const inside = /^\/(projects#|about$)/.test(link.getAttribute('href')!)
      expect(link.getAttribute('target'), link.textContent ?? '').toBe(inside ? null : '_blank')
    }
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
