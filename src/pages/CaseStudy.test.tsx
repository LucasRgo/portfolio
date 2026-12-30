import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { projects } from '@/content/projects'
import { renderApp } from '@/test/render'

describe('página do case', () => {
  it('cada projeto tem página com título, papel e stack', () => {
    for (const p of projects) {
      const { unmount } = renderApp(`/projects/${p.slug}`, 'en')
      expect(screen.getByRole('heading', { level: 1, name: new RegExp(p.name.en) })).toBeInTheDocument()
      expect(screen.getByText(p.role.en)).toBeInTheDocument()
      unmount()
    }
  })

  it('mostra os números de destaque e o diagrama interativo', () => {
    renderApp('/projects/qualityai', 'pt')
    expect(screen.getByText('dos atendimentos avaliados')).toBeInTheDocument()
    expect(screen.getAllByText('100%').length).toBeGreaterThan(0)
    expect(screen.getByRole('img', { name: /arquitetura do quality ia/i })).toBeInTheDocument()
  })

  it('projetos confidenciais sem tela pública ganham uma ilustração animada', () => {
    renderApp('/projects/audit', 'en')
    expect(screen.getByRole('group', { name: /^audit: / })).toBeInTheDocument()
  })

  it('a galeria abre as fotos no visualizador e navega com as setas', async () => {
    const user = userEvent.setup()
    renderApp('/projects/paraplace', 'en')
    await user.click(screen.getByRole('button', { name: 'Open the ParaPlace gallery' }))
    const dialog = screen.getByRole('dialog', { name: 'Media viewer' })
    expect(within(dialog).getByText('1/5')).toBeInTheDocument()
    await user.keyboard('{ArrowRight}')
    expect(within(dialog).getByText('2/5')).toBeInTheDocument()
  })

  it('anterior e próximo percorrem os projetos em ciclo', () => {
    renderApp('/projects/oithaisa', 'en')
    const nav = screen.getByRole('navigation', { name: 'all projects' })
    expect(within(nav).getByRole('link', { name: /previous.*ParaPlace/i })).toHaveAttribute('href', '/projects/paraplace')
    expect(within(nav).getByRole('link', { name: /next.*Quality IA/i })).toHaveAttribute('href', '/projects/qualityai')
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
