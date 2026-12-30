import { describe, expect, it } from 'vitest'
import { ui } from '@/i18n/ui'
import type { Locale } from '@/i18n/locale'
import type { ThemeId } from '@/theme/themes'
import { projects } from '@/content/projects'
import { complete, runCommand, type CommandResult } from './commands'

const ctx = (locale: Locale = 'en', theme: ThemeId = 'sommelier') => ({ locale, t: ui[locale], theme })
const text = (r: CommandResult) => r.lines.map((line) => line.map((s) => s.text).join('')).join('\n')
const links = (r: CommandResult) => r.lines.flat().filter((s) => s.to).map((s) => s.to)

describe('runCommand', () => {
  it('help lista todos os comandos', () => {
    const out = text(runCommand('help', ctx()))
    for (const cmd of ['help', 'whoami', 'ls', 'cat', 'open', 'cd', 'theme', 'lang', 'contact', 'resume', 'clear']) {
      expect(out).toContain(cmd)
    }
  })

  it('whoami responde no idioma atual', () => {
    expect(text(runCommand('whoami', ctx('pt')))).toContain('engenheiro de ia')
    expect(text(runCommand('whoami', ctx('en')))).toContain('ai engineer')
  })

  it('ls sem argumento mostra os diretórios', () => {
    const out = text(runCommand('ls', ctx()))
    expect(out).toContain('projects/')
    expect(out).toContain('lab/')
    expect(out).toContain('freelance/')
  })

  it('ls projects lista cada projeto com link para o case', () => {
    for (const input of ['ls projects', 'ls projects/', 'ls ./projects']) {
      const r = runCommand(input, ctx())
      for (const p of projects) {
        expect(text(r)).toContain(p.slug)
        expect(links(r)).toContain(`/projects#${p.slug}`)
      }
    }
  })

  it('ls lab e ls freelance listam as seções secundárias', () => {
    expect(text(runCommand('ls lab', ctx()))).toContain('tddorchestrator')
    expect(text(runCommand('ls freelance', ctx()))).toContain('neidicred')
  })

  it('ls com diretório inexistente mostra erro', () => {
    const r = runCommand('ls secrets', ctx())
    expect(text(r)).toContain('no such directory: secrets')
    expect(r.lines[0]?.[0]?.tone).toBe('danger')
  })

  it('cat <projeto>.md mostra nome, resumo e link para o case', () => {
    const r = runCommand('cat oithaisa.md', ctx('pt'))
    const out = text(r)
    expect(out).toContain('# OiThaísa')
    expect(out).toContain('camada de agentes')
    expect(links(r)).toContain('/projects#oithaisa')
    // também aceita caminho e sem extensão
    expect(text(runCommand('cat projects/oithaisa.md', ctx()))).toContain('# OiThaísa')
    expect(text(runCommand('cat oithaisa', ctx()))).toContain('# OiThaísa')
  })

  it('cat de arquivo inexistente mostra erro', () => {
    expect(text(runCommand('cat passwords.txt', ctx()))).toContain('no such file: passwords.txt')
    expect(text(runCommand('cat', ctx()))).toContain('usage:')
  })

  it('open navega para o case do projeto', () => {
    expect(runCommand('open qualityai', ctx()).effect).toEqual({ type: 'navigate', to: '/projects#qualityai' })
    expect(runCommand('open nope', ctx()).effect).toBeUndefined()
    expect(text(runCommand('open nope', ctx()))).toContain('nope')
  })

  it('cd rola até a seção, e cd projects/<slug> abre o case', () => {
    expect(runCommand('cd projects', ctx()).effect).toEqual({ type: 'scroll', id: 'projects' })
    expect(runCommand('cd contact', ctx()).effect).toEqual({ type: 'scroll', id: 'contact' })
    expect(runCommand('cd projects/audit', ctx()).effect).toEqual({ type: 'navigate', to: '/projects#audit' })
    expect(runCommand('cd ~', ctx()).effect).toEqual({ type: 'scroll', id: 'top' })
    expect(text(runCommand('cd /etc', ctx()))).toContain('no such directory')
  })

  it('theme lista temas, marca o atual e troca de tema', () => {
    const out = text(runCommand('theme', ctx('en', 'nord')))
    expect(out).toContain('tokyo-night')
    expect(out).toContain('current theme: Nord')
    expect(runCommand('theme gruvbox', ctx()).effect).toEqual({ type: 'theme', id: 'gruvbox' })
    expect(runCommand('theme solarized', ctx()).effect).toBeUndefined()
  })

  it('lang troca o idioma', () => {
    expect(runCommand('lang pt', ctx('en')).effect).toEqual({ type: 'locale', locale: 'pt' })
    expect(runCommand('lang de', ctx()).effect).toBeUndefined()
  })

  it('contact mostra email e redes', () => {
    const out = text(runCommand('contact', ctx()))
    expect(out).toContain('lucas.lrg0005@gmail.com')
    expect(out).toContain('linkedin.com/in/lucasrgoveiadev')
    expect(out).toContain('github.com/LucasRgo')
  })

  it('resume e clear produzem efeitos', () => {
    expect(runCommand('resume', ctx()).effect).toEqual({ type: 'navigate', to: '/resume' })
    expect(runCommand('clear', ctx()).effect).toEqual({ type: 'clear' })
  })

  it('normaliza espaços e maiúsculas', () => {
    expect(text(runCommand('   WHOAMI  ', ctx()))).toContain('lucas r. goveia')
  })

  it('sudo tem resposta própria e comandos desconhecidos sugerem help', () => {
    expect(text(runCommand('sudo rm -rf /', ctx()))).toContain('sudoers')
    expect(text(runCommand('vim', ctx()))).toContain('command not found: vim')
  })

  it('entrada vazia não produz saída', () => {
    expect(runCommand('   ', ctx()).lines).toEqual([])
  })

  it('neofetch mostra o retrato em ASCII e as infos do sistema', () => {
    const r = runCommand('neofetch', ctx('en', 'nord'))
    expect(r.lines.length).toBeGreaterThan(20)
    const out = text(r)
    expect(out).toContain('lucas@sommelierdecodigo')
    expect(out).toContain('Omarchy (Arch Linux)')
    expect(out).not.toMatch(/fedora/i)
    expect(out).toContain('Nord')
  })

  it('play abre o vídeo, e avisa quando o projeto não tem vídeo', () => {
    expect(runCommand('play agendai', ctx()).effect).toEqual({ type: 'media', slug: 'agendai', kind: 'video' })
    expect(runCommand('play moviewizard', ctx()).effect).toEqual({ type: 'media', slug: 'moviewizard', kind: 'video' })
    const none = runCommand('play oithaisa', ctx())
    expect(none.effect).toBeUndefined()
    expect(text(none)).toContain('no video')
    expect(text(runCommand('play', ctx()))).toContain('usage: play <project>')
  })

  it('gallery abre fotos de projeto, certificados e avaliações', () => {
    expect(runCommand('gallery paraplace', ctx()).effect).toEqual({ type: 'media', slug: 'paraplace', kind: 'gallery' })
    expect(runCommand('gallery certs', ctx()).effect).toEqual({ type: 'media', slug: 'certs', kind: 'gallery' })
    expect(runCommand('gallery reviews', ctx()).effect).toEqual({ type: 'media', slug: 'reviews', kind: 'gallery' })
    expect(runCommand('gallery audit', ctx()).effect).toBeUndefined()
  })

  it('top lista os projetos com link para o case', () => {
    const r = runCommand('top', ctx())
    for (const p of projects) expect(links(r)).toContain(`/projects#${p.slug}`)
  })

  it('stack desenha a árvore de tecnologias', () => {
    const out = text(runCommand('stack', ctx()))
    expect(out).toContain('├── ')
    expect(out).toContain('└── ')
    expect(out).toContain('k3s')
  })

  it('reviews e certs mostram depoimentos e certificados', () => {
    expect(text(runCommand('reviews', ctx('pt')))).toContain('★★★★★')
    expect(text(runCommand('certs', ctx()))).toContain('CS50')
  })

  it('email copia, hire abre o WhatsApp, e os dois destravam a conquista de contato', () => {
    const email = runCommand('email', ctx())
    expect(email.effect).toEqual({ type: 'copy', text: 'lucas.lrg0005@gmail.com' })
    expect(email.unlock).toBe('contact')
    const hire = runCommand('hire', ctx('pt'))
    expect(hire.effect?.type).toBe('external')
    expect(hire.unlock).toBe('contact')
  })

  it('theme random sorteia um tema diferente do atual, de forma estável pela semente', () => {
    const a = runCommand('theme random', { ...ctx('en', 'sommelier'), seed: 3 })
    const b = runCommand('theme random', { ...ctx('en', 'sommelier'), seed: 3 })
    expect(a.effect).toEqual(b.effect)
    expect(a.effect?.type).toBe('theme')
    expect(a.effect).not.toEqual({ type: 'theme', id: 'sommelier' })
  })

  it('history numera os comandos anteriores', () => {
    const out = text(runCommand('history', { ...ctx(), history: ['whoami', 'ls'] }))
    expect(out).toMatch(/1\s+whoami/)
    expect(out).toMatch(/2\s+ls/)
    expect(text(runCommand('history', ctx()))).toContain('no commands yet')
  })

  it('achievements mostra o progresso e esconde as bloqueadas', () => {
    const out = text(runCommand('achievements', { ...ctx(), achievements: ['hello', 'neo'] }))
    expect(out).toContain('2/')
    expect(out).toContain('Hello, terminal')
    expect(out).toContain('???')
  })

  it('easter eggs: matrix, sl, cowsay, echo, fortune e sudo', () => {
    expect(runCommand('matrix', ctx()).effect).toEqual({ type: 'fx', name: 'matrix' })
    expect(runCommand('matrix', ctx()).unlock).toBe('neo')
    expect(runCommand('sl', ctx()).effect).toEqual({ type: 'fx', name: 'sl' })
    expect(text(runCommand('cowsay Olá Mundo', ctx()))).toContain('< Olá Mundo >')
    expect(text(runCommand('echo Mantém Maiúsculas', ctx()))).toBe('Mantém Maiúsculas')
    expect(text(runCommand('fortune', { ...ctx(), seed: 1 }))).toBe(text(runCommand('fortune', { ...ctx(), seed: 1 })))
    expect(runCommand('sudo make me a sandwich', ctx()).unlock).toBe('root')
  })

  it('exit pede para fechar o terminal flutuante', () => {
    expect(runCommand('exit', ctx()).effect).toEqual({ type: 'exit' })
  })

  it('cd também leva às novas seções', () => {
    expect(runCommand('cd testimonials', ctx()).effect).toEqual({ type: 'scroll', id: 'testimonials' })
    expect(runCommand('cd reviews', ctx()).effect).toEqual({ type: 'scroll', id: 'testimonials' })
    expect(runCommand('cd resume', ctx()).effect).toEqual({ type: 'navigate', to: '/resume' })
  })
})

describe('complete (Tab)', () => {
  it('completa o comando inteiro quando só há uma opção', () => {
    expect(complete('neo')).toEqual({ value: 'neofetch ', options: [] })
    expect(complete('  whoa')).toEqual({ value: 'whoami ', options: [] })
  })

  it('estende até o prefixo comum e lista as opções quando há várias', () => {
    expect(complete('h')).toEqual({ value: 'h', options: ['hack', 'help', 'hire', 'history'] })
    expect(complete('hi')).toEqual({ value: 'hi', options: ['hire', 'history'] })
  })

  it('completa argumentos de acordo com o comando', () => {
    expect(complete('open oit')).toEqual({ value: 'open oithaisa', options: [] })
    expect(complete('theme tok')).toEqual({ value: 'theme tokyo-night', options: [] })
    expect(complete('play m')).toEqual({ value: 'play moviewizard', options: [] })
    expect(complete('cd projects/q')).toEqual({ value: 'cd projects/qualityai', options: [] })
    expect(complete('lang ').options).toEqual(['pt', 'en'])
  })

  it('não mexe quando não há opção', () => {
    expect(complete('xyz')).toEqual({ value: 'xyz', options: [] })
    expect(complete('open zzz')).toEqual({ value: 'open zzz', options: [] })
  })
})

describe('agents', () => {
  it('lista os agentes com canais e número de tools, cada nome roda o detalhe', () => {
    const result = runCommand('agents', ctx())
    const out = text(result)
    expect(out).toContain('a24')
    expect(out).toContain('amigomedico')
    const a24 = result.lines.flat().find((seg) => seg.text.trim() === 'a24')
    expect(a24?.run).toBe('agents a24')
  })

  it('agents <nome> mostra as tools reais e a trava em código', () => {
    const out = text(runCommand('agents a24', ctx()))
    expect(out).toContain('buscar_associado()')
    expect(out).toContain('pedir_localizacao_whatsapp()')
    expect(out).toContain('injury')
  })

  it('agente desconhecido falha, e ls/cd conhecem agents', () => {
    expect(runCommand('agents nope', ctx()).lines[0]![0]!.tone).toBe('danger')
    expect(text(runCommand('ls agents', ctx()))).toContain('neoticket')
    expect(runCommand('cd agents', ctx()).effect).toEqual({ type: 'scroll', id: 'agents' })
  })

  it('Tab completa o nome do agente', () => {
    expect(complete('agents neo')).toEqual({ value: 'agents neoticket', options: [] })
  })
})
