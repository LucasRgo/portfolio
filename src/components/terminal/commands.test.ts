import { describe, expect, it } from 'vitest'
import { ui } from '@/i18n/ui'
import type { Locale } from '@/i18n/locale'
import type { ThemeId } from '@/theme/themes'
import { projects } from '@/content/projects'
import { runCommand, type CommandResult } from './commands'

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
        expect(links(r)).toContain(`/projects/${p.slug}`)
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
    expect(links(r)).toContain('/projects/oithaisa')
    // também aceita caminho e sem extensão
    expect(text(runCommand('cat projects/oithaisa.md', ctx()))).toContain('# OiThaísa')
    expect(text(runCommand('cat oithaisa', ctx()))).toContain('# OiThaísa')
  })

  it('cat de arquivo inexistente mostra erro', () => {
    expect(text(runCommand('cat passwords.txt', ctx()))).toContain('no such file: passwords.txt')
    expect(text(runCommand('cat', ctx()))).toContain('usage:')
  })

  it('open navega para o case do projeto', () => {
    expect(runCommand('open qualityai', ctx()).effect).toEqual({ type: 'navigate', to: '/projects/qualityai' })
    expect(runCommand('open nope', ctx()).effect).toBeUndefined()
    expect(text(runCommand('open nope', ctx()))).toContain('nope')
  })

  it('cd rola até a seção, e cd projects/<slug> abre o case', () => {
    expect(runCommand('cd projects', ctx()).effect).toEqual({ type: 'scroll', id: 'projects' })
    expect(runCommand('cd contact', ctx()).effect).toEqual({ type: 'scroll', id: 'contact' })
    expect(runCommand('cd projects/audit', ctx()).effect).toEqual({ type: 'navigate', to: '/projects/audit' })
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
    expect(out).toContain('lucas.lrg.0005@gmail.com')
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
})
