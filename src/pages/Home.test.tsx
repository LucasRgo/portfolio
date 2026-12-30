import { screen, waitFor, within } from '@testing-library/react'
import { setReducedMotion } from '@/test/media'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { projects } from '@/content/projects'
import { channelScenes } from '@/content/story'
import { renderApp } from '@/test/render'

describe('Home', () => {
  it('mostra nome, cargo e posicionamento no hero', () => {
    renderApp('/v/classica', 'pt')
    expect(screen.getByRole('heading', { level: 1, name: 'Lucas R. Goveia' })).toBeInTheDocument()
    expect(screen.getAllByText(/Engenheiro de IA/).length).toBeGreaterThan(0)
    expect(screen.getByText('AI agents que trabalham de verdade.')).toBeInTheDocument()
  })

  it('lista os projetos na ordem de destaque, cada um com link para o case', () => {
    renderApp('/v/classica', 'en')
    const section = screen.getByRole('region', { name: /selected work/i })
    const titles = within(section).getAllByRole('heading', { level: 3 })
    expect(titles).toHaveLength(projects.length)
    expect(titles[0]).toHaveTextContent('OiThaísa')
    for (const p of projects) {
      expect(within(section).getByRole('link', { name: p.name.en })).toHaveAttribute('href', `/projects#${p.slug}`)
    }
  })

  it('o card em destaque traz a cena do sistema, com o roteiro em texto e selo de dados de exemplo', () => {
    renderApp('/v/classica', 'en')
    const scene = screen.getByRole('group', { name: /OiThaísa: AI agents that serve customers/ })
    expect(within(scene).getByText(/An AI agent answers and solves it right there/)).toBeInTheDocument()
    expect(within(scene).getByText('sample data')).toBeInTheDocument()
  })

  it('a história da trava vem antes dos agentes, com as falas legíveis sem animação', () => {
    renderApp('/v/classica', 'en')
    const story = screen.getByRole('region', { name: "Code got cheap. Understanding didn't." })
    expect(within(story).getAllByRole('listitem')).toHaveLength(4)
    expect(story.compareDocumentPosition(document.getElementById('agents')!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('cada cena do canal aponta para um case que existe', () => {
    renderApp('/v/classica', 'pt')
    const section = screen.getByRole('region', { name: 'O mesmo problema, em 3D' })
    for (const scene of channelScenes) {
      expect(projects.some((p) => p.slug === scene.slug)).toBe(true)
      expect(within(section).getByRole('link', { name: new RegExp(scene.work.pt) })).toHaveAttribute('href', `/projects#${scene.slug}`)
    }
  })

  it('a home tem todas as seções que o menu e o terminal apontam', () => {
    renderApp('/v/classica', 'en')
    for (const id of ['guard', 'agents', 'projects', 'sommelier', 'stack', 'freelance', 'testimonials', 'lab', 'certs', 'contact']) {
      expect(document.getElementById(id), id).toBeInTheDocument()
    }
    expect(screen.getByRole('heading', { name: 'Stack' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'What clients say' })).toBeInTheDocument()
  })

  it('vídeos abrem no visualizador de mídia', async () => {
    const user = userEvent.setup()
    renderApp('/v/classica', 'en')
    await user.click(screen.getByRole('button', { name: 'Play the AgendAI video' }))
    const dialog = await screen.findByRole('dialog', { name: 'Media viewer' }, { timeout: 5000 })
    expect(dialog.querySelector('iframe')?.getAttribute('src')).toContain('youtube-nocookie.com/embed/cIUXZlHVqK0')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('a stack mostra onde cada tecnologia é usada', async () => {
    const user = userEvent.setup()
    renderApp('/v/classica', 'en')
    const stack = screen.getByRole('region', { name: 'Stack' })
    await user.click(within(stack).getByRole('button', { name: 'pgvector' }))
    expect(await within(stack).findByRole('link', { name: 'projects/qualityai' })).toHaveAttribute('href', '/projects#qualityai')
  })

  it('trocar o idioma no cabeçalho traduz a página', async () => {
    const user = userEvent.setup()
    renderApp('/v/classica', 'pt')
    expect(screen.getByRole('heading', { name: 'Projetos em destaque' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'EN, English' }))
    expect(screen.getByRole('heading', { name: 'Selected work' })).toBeInTheDocument()
  })

  it('rota desconhecida mostra o erro no estilo do terminal', () => {
    renderApp('/nao-existe', 'en')
    expect(screen.getByRole('heading', { name: /no such directory: \/nao-existe/i })).toBeInTheDocument()
  })
})

describe('agentes', () => {
  it('a seção de agentes vem logo depois do hero, com os agentes e suas tools', () => {
    renderApp('/v/classica', 'en')
    const section = screen.getByRole('region', { name: 'Agents that actually do the work' })
    expect(within(section).getByRole('group', { name: /OiThaísa: a call handled by the voice agent/ })).toBeInTheDocument()
    expect(within(section).getByText('buscar_associado()')).toBeInTheDocument()
    expect(within(section).getByText('tools they call')).toBeInTheDocument()
  })

  it('as abas trocam o agente no painel, sem abrir o terminal, e as setas navegam', async () => {
    const user = userEvent.setup()
    renderApp('/v/classica', 'en')
    const tablist = screen.getByRole('tablist', { name: 'Agents that actually do the work' })
    expect(within(tablist).getAllByRole('tab')).toHaveLength(10)
    await user.click(within(tablist).getByRole('tab', { name: 'neoticket' }))
    const panel = screen.getByRole('tabpanel')
    expect(within(panel).getByRole('heading', { name: 'Tickets' })).toBeInTheDocument()
    expect(within(panel).getByText('reenviar_ingresso()')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Floating terminal' })).not.toBeInTheDocument()
    await user.keyboard('{ArrowRight}')
    expect(within(tablist).getByRole('tab', { name: 'associado' })).toHaveAttribute('aria-selected', 'true')
    expect(within(tablist).getByRole('tab', { name: 'associado' })).toHaveFocus()
  })

  it('a cena não tem barra de controles: clicar nela, ou Enter, pausa e retoma', async () => {
    setReducedMotion(false)
    const user = userEvent.setup()
    renderApp('/projects/qualityai', 'en')
    const scene = screen.getByRole('group', { name: /Quality IA/ })
    await user.click(within(scene).getByRole('button', { name: 'Pause the animation' }))
    expect(within(scene).getAllByRole('button')).toHaveLength(1)
    expect(within(scene).getByRole('button', { name: 'Play the animation' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(within(scene).getByRole('button', { name: 'Pause the animation' })).toBeInTheDocument()
  })
})

describe('retrato do hero', () => {
  it('a foto nasce em ASCII da mesma imagem e o neofetch do terminal a revela; o botão volta ao ASCII', async () => {
    const user = userEvent.setup()
    renderApp('/v/classica', 'en')
    const photo = screen.getByRole('img', { name: /photo of lucas/i })
    const figure = photo.closest('figure')!
    // com movimento reduzido o roteiro já rodou, então o neofetch já revelou a foto
    const toggle = within(figure).getByRole('button', { name: /see the photo as ascii/i })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    expect(figure.querySelector('pre')?.textContent?.split('\n').length).toBeGreaterThan(40)
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
  })
})

