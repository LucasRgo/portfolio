import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { projects } from '@/content/projects'
import { renderApp } from '@/test/render'

describe('Home', () => {
  it('mostra nome, cargo e posicionamento no hero', () => {
    renderApp('/', 'pt')
    expect(screen.getByRole('heading', { level: 1, name: 'Lucas R. Goveia' })).toBeInTheDocument()
    expect(screen.getAllByText(/Engenheiro de IA/).length).toBeGreaterThan(0)
    expect(screen.getByText(/plataformas de IA que rodam em produção/)).toBeInTheDocument()
  })

  it('lista os projetos na ordem de destaque, cada um com link para o case', () => {
    renderApp('/', 'en')
    const section = screen.getByRole('region', { name: /selected work/i })
    const titles = within(section).getAllByRole('heading', { level: 3 })
    expect(titles).toHaveLength(projects.length)
    expect(titles[0]).toHaveTextContent('OiThaísa')
    for (const p of projects) {
      expect(within(section).getByRole('link', { name: p.name.en })).toHaveAttribute('href', `/projects/${p.slug}`)
    }
  })

  it('o card em destaque traz o diagrama de arquitetura acessível', () => {
    renderApp('/', 'en')
    expect(screen.getByRole('img', { name: /oithaísa architecture/i })).toBeInTheDocument()
  })

  it('placeholders [PREENCHER] aparecem destacados', () => {
    renderApp('/', 'pt')
    const marks = document.querySelectorAll('mark.placeholder-mark')
    expect(marks.length).toBeGreaterThan(0)
    expect([...marks].some((m) => m.textContent?.includes('Growthflix'))).toBe(true)
  })

  it('trocar o idioma no cabeçalho traduz a página', async () => {
    const user = userEvent.setup()
    renderApp('/', 'pt')
    expect(screen.getByRole('heading', { name: 'Projetos em destaque' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'English' }))
    expect(screen.getByRole('heading', { name: 'Selected work' })).toBeInTheDocument()
  })

  it('rota desconhecida mostra o erro no estilo do terminal', () => {
    renderApp('/nao-existe', 'en')
    expect(screen.getByRole('heading', { name: /no such directory: \/nao-existe/i })).toBeInTheDocument()
  })
})
