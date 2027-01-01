import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { projects } from '@/content/projects'
import { renderApp } from '@/test/render'

const caseOf = (slug: string) => within(document.getElementById(slug)!)

describe('página dos projetos', () => {
  it('uma página só, com todos os projetos completos', async () => {
    renderApp('/projects', 'en')
    expect(screen.getByRole('heading', { level: 1, name: 'Projects' })).toBeInTheDocument()
    // Os de baixo se completam logo depois da abertura.
    for (const p of projects) {
      expect(await caseOf(p.slug).findByText(p.role.en, undefined, { timeout: 5000 })).toBeInTheDocument()
      expect(caseOf(p.slug).getByRole('heading', { level: 2, name: new RegExp(p.name.en) })).toBeInTheDocument()
      if (p.diagram) expect(caseOf(p.slug).getByRole('img', { name: new RegExp(p.diagram.title.en.replace(/[()]/g, '.')) })).toBeInTheDocument()
    }
  })

  it('/projects#qualityai já abre com o projeto pedido completo', () => {
    renderApp('/projects#qualityai', 'pt')
    expect(caseOf('qualityai').getByText('dos atendimentos avaliados')).toBeInTheDocument()
    expect(caseOf('qualityai').getByRole('img', { name: /arquitetura do quality ia/i })).toBeInTheDocument()
  })

  it('/projects/audit traz só esse projeto, com o nome dele como título da página', () => {
    renderApp('/projects/audit', 'en')
    expect(caseOf('audit').getByRole('group', { name: /^audit: / })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Systems audit and reliability' })).toBeInTheDocument()
    expect(document.getElementById('oithaisa')).toBeNull()
    expect(document.title).toBe('Systems audit, CI/CD and MySQL migration · Lucas R. Goveia')
  })

  it('a página Sobre diz o que eu faço e leva aos projetos', () => {
    renderApp('/about', 'pt')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Lucas R. Goveia, engenheiro de IA')
    expect(screen.getByText(/engenheiro de inteligência artificial/)).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'OiThaísa' })[0]).toHaveAttribute('href', '/projects/oithaisa')
  })

  it('a galeria abre as fotos no visualizador e navega com as setas', async () => {
    const user = userEvent.setup()
    renderApp('/projects#paraplace', 'en')
    await user.click(screen.getByRole('button', { name: 'Open the ParaPlace gallery' }))
    const dialog = await screen.findByRole('dialog', { name: 'Media viewer' }, { timeout: 5000 })
    expect(within(dialog).getByText('1/5')).toBeInTheDocument()
    await user.keyboard('{ArrowRight}')
    expect(within(dialog).getByText('2/5')).toBeInTheDocument()
  })

  it('o índice leva a cada projeto', () => {
    renderApp('/projects', 'en')
    const index = screen.getByRole('navigation', { name: 'Projects' })
    expect(within(index).getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual(projects.map((p) => `/projects#${p.slug}`))
  })

  it('no fim, a janela vazia leva o que a pessoa escreveu para o WhatsApp', async () => {
    const user = userEvent.setup()
    const open = vi.spyOn(window, 'open').mockReturnValue(null)
    renderApp('/projects#seu-projeto', 'pt')
    await user.type(screen.getByRole('textbox', { name: /o que o seu time está construindo/i }), 'um agente de voz{Enter}')
    expect(open).toHaveBeenCalledWith(expect.stringContaining('text=um%20agente%20de%20voz'), '_blank', 'noopener')
    open.mockRestore()
  })

  it('slug desconhecido cai no erro do terminal', () => {
    renderApp('/projects/nope', 'en')
    expect(screen.getByRole('heading', { name: /no such directory/i })).toBeInTheDocument()
  })

  it('o currículo oferece os PDFs nos dois idiomas', () => {
    renderApp('/resume', 'pt')
    expect(screen.getByRole('link', { name: 'Baixar PDF (PT)' })).toHaveAttribute('href', '/resume/lucas-r-goveia-pt.pdf')
    expect(screen.getByRole('link', { name: 'Baixar PDF (EN)' })).toHaveAttribute('href', '/resume/lucas-r-goveia-en.pdf')
  })
})
