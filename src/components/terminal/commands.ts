import { contact, whatsappUrl } from '@/content/contact'
import { freelance } from '@/content/freelance'
import { lab } from '@/content/lab'
import { profile } from '@/content/profile'
import { projects } from '@/content/projects'
import type { L10n } from '@/content/types'
import { isLocale, type Locale } from '@/i18n/locale'
import { format, ui, type UIStrings } from '@/i18n/ui'
import { THEMES, isThemeId, themeLabel, type ThemeId } from '@/theme/themes'

export type Tone = 'fg' | 'muted' | 'accent' | 'info' | 'warn' | 'danger' | 'heading'

export interface Segment {
  text: string
  tone?: Tone
  /** Rota interna (react router). */
  to?: string
  /** Link externo ou mailto. */
  href?: string
}

export type Line = Segment[]

export type Effect =
  | { type: 'navigate'; to: string }
  | { type: 'scroll'; id: string }
  | { type: 'theme'; id: ThemeId }
  | { type: 'locale'; locale: Locale }
  | { type: 'clear' }

export interface CommandResult {
  lines: Line[]
  effect?: Effect
}

export interface CommandContext {
  locale: Locale
  t: UIStrings
  theme: ThemeId
}

export const COMMANDS = ['help', 'whoami', 'ls', 'cat', 'open', 'cd', 'theme', 'lang', 'contact', 'resume', 'clear'] as const
export type CommandName = (typeof COMMANDS)[number]

const USAGE: Partial<Record<CommandName, string>> = {
  ls: 'ls [dir]',
  cat: 'cat <file>',
  open: 'open <project>',
  cd: 'cd <section>',
  theme: 'theme [name]',
  lang: 'lang <pt|en>',
}

export const SECTIONS = ['projects', 'stack', 'lab', 'freelance', 'contact'] as const

const s = (text: string, tone?: Tone, extra: Omit<Segment, 'text' | 'tone'> = {}): Segment => ({ text, tone, ...extra })
const say = (text: string, tone: Tone = 'fg'): CommandResult => ({ lines: [[s(text, tone)]] })
const fail = (text: string): CommandResult => say(text, 'danger')

/** Remove ./, ~/, barra final e extensões conhecidas. */
function clean(arg: string): string {
  return arg
    .replace(/^(\.\/|~\/)+/, '')
    .replace(/\/+$/, '')
    .replace(/\.(md|txt)$/, '')
}

function stripDir(arg: string): string {
  return clean(arg).replace(/^(projects|lab|freelance)\//, '')
}

function findEntry(slug: string) {
  const project = projects.find((p) => p.slug === slug)
  if (project) return { kind: 'project' as const, project }
  const side = [...lab, ...freelance].find((p) => p.slug === slug)
  if (side) return { kind: 'side' as const, entry: side }
  return undefined
}

function listing(entries: Array<{ slug: string; name: L10n }>, locale: Locale, linkPrefix?: string): CommandResult {
  const width = Math.max(...entries.map((e) => e.slug.length)) + 3
  return {
    lines: entries.map((e) => [
      s(`${e.slug}/`, 'accent', linkPrefix ? { to: `${linkPrefix}${e.slug}` } : {}),
      s(' '.repeat(width - e.slug.length - 1)),
      s(e.name[locale], 'muted'),
    ]),
  }
}

function help(t: UIStrings): CommandResult {
  const rows = COMMANDS.map((cmd) => [USAGE[cmd] ?? cmd, t.terminal.help[cmd]] as const)
  const width = Math.max(...rows.map(([u]) => u.length)) + 2
  return {
    lines: [[s(t.terminal.helpHeader, 'muted')], ...rows.map(([usage, desc]) => [s(usage.padEnd(width), 'accent'), s(desc, 'muted')])],
  }
}

function ls(arg: string | undefined, ctx: CommandContext): CommandResult {
  const dir = arg ? clean(arg) : ''
  if (dir === '' || dir === '.' || dir === '~') {
    return {
      lines: [
        [
          s('projects/', 'info'),
          s('  '),
          s('lab/', 'info'),
          s('  '),
          s('freelance/', 'info'),
          s('  '),
          s('resume.pdf', 'fg', { to: '/resume' }),
          s('  '),
          s('contact.txt'),
        ],
      ],
    }
  }
  if (dir === 'projects') return listing(projects, ctx.locale, '/projects/')
  if (dir === 'lab') return listing(lab, ctx.locale)
  if (dir === 'freelance') return listing(freelance, ctx.locale)
  return fail(format(ctx.t.terminal.noSuchDir, { dir: arg ?? '' }))
}

function contactLines(): CommandResult {
  return {
    lines: [
      [s('email     ', 'muted'), s(contact.email, 'accent', { href: `mailto:${contact.email}` })],
      [s('linkedin  ', 'muted'), s(contact.linkedin.href.replace('https://www.', ''), 'accent', { href: contact.linkedin.href })],
      [s('github    ', 'muted'), s(contact.github.href.replace('https://', ''), 'accent', { href: contact.github.href })],
      [s('instagram ', 'muted'), s(contact.instagram.handle, 'accent', { href: contact.instagram.href })],
      [s('whatsapp  ', 'muted'), s('wa.me', 'accent', { href: whatsappUrl(contact.whatsapp.message.pt) })],
    ],
  }
}

function cat(arg: string | undefined, ctx: CommandContext): CommandResult {
  if (!arg) return fail(format(ctx.t.terminal.usage, { usage: USAGE.cat! }))
  const name = stripDir(arg)
  if (name === 'contact') return contactLines()
  if (name === 'resume.pdf' || name === 'resume') {
    return { lines: [[s(format(ctx.t.terminal.opening, { target: '/resume' }), 'muted')]], effect: { type: 'navigate', to: '/resume' } }
  }
  const found = findEntry(name)
  if (!found) return fail(format(ctx.t.terminal.noSuchFile, { file: arg }))
  const { locale, t } = ctx

  if (found.kind === 'side') {
    const e = found.entry
    const lines: Line[] = [[s(`# ${e.name[locale]}`, 'heading')], [s(e.summary[locale])]]
    if (e.stack.length) lines.push([s(`${t.project.stack}: `, 'muted'), s(e.stack.join(' · '))])
    return { lines }
  }

  const p = found.project
  const lines: Line[] = [
    [s(`# ${p.name[locale]}`, 'heading')],
    [s(p.category[locale], 'muted')],
    [s(p.summary[locale])],
    [s(`${t.project.role}: `, 'muted'), s(p.role[locale])],
    [s(`${t.project.stack}: `, 'muted'), s(p.stack.join(' · '))],
  ]
  if (p.status) lines.push([s(`${t.project.status}: `, 'muted'), s(p.status.label[locale], 'accent')])
  lines.push([s('→ ', 'accent'), s(t.terminal.openCase, 'accent', { to: `/projects/${p.slug}` })])
  return { lines }
}

function open(arg: string | undefined, ctx: CommandContext): CommandResult {
  if (!arg) return fail(format(ctx.t.terminal.usage, { usage: USAGE.open! }))
  const slug = stripDir(arg)
  const found = findEntry(slug)
  if (!found) return fail(format(ctx.t.terminal.noSuchFile, { file: arg }))
  if (found.kind === 'side') return say(ctx.t.terminal.noCase, 'warn')
  const to = `/projects/${slug}`
  return { lines: [[s(format(ctx.t.terminal.opening, { target: to }), 'muted')]], effect: { type: 'navigate', to } }
}

function cd(arg: string | undefined, ctx: CommandContext): CommandResult {
  const target = arg === undefined ? '~' : arg
  if (target === '~' || target === '..' || target === '~/') return { lines: [], effect: { type: 'scroll', id: 'top' } }
  const dir = clean(target)
  if ((SECTIONS as readonly string[]).includes(dir)) return { lines: [], effect: { type: 'scroll', id: dir } }
  const match = /^projects\/([a-z0-9]+)$/.exec(dir)
  if (match && projects.some((p) => p.slug === match[1])) {
    return open(match[1], ctx)
  }
  return fail(format(ctx.t.terminal.noSuchDir, { dir: target }))
}

function theme(arg: string | undefined, ctx: CommandContext): CommandResult {
  if (!arg) {
    const width = Math.max(...THEMES.map((th) => th.id.length)) + 2
    return {
      lines: [
        ...THEMES.map((th) => [
          s(th.id === ctx.theme ? '* ' : '  ', 'accent'),
          s(th.id.padEnd(width), th.id === ctx.theme ? 'accent' : 'fg'),
          s(th.label, 'muted'),
        ]),
        [s(format(ctx.t.terminal.themeCurrent, { theme: themeLabel(ctx.theme) }), 'muted')],
      ],
    }
  }
  if (!isThemeId(arg)) return fail(format(ctx.t.terminal.themeUnknown, { theme: arg }))
  return { lines: [[s(format(ctx.t.terminal.themeSet, { theme: themeLabel(arg) }), 'accent')]], effect: { type: 'theme', id: arg } }
}

function lang(arg: string | undefined, ctx: CommandContext): CommandResult {
  if (!isLocale(arg)) return fail(format(ctx.t.terminal.usage, { usage: USAGE.lang! }))
  return { lines: [[s(ui[arg].terminal.langSet, 'accent')]], effect: { type: 'locale', locale: arg } }
}

export function runCommand(input: string, ctx: CommandContext): CommandResult {
  const [name, ...args] = input.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (!name) return { lines: [] }
  const arg = args[0]

  switch (name) {
    case 'help':
    case 'man':
      return help(ctx.t)
    case 'whoami':
      return { lines: profile.whoami[ctx.locale].map((text, i) => [s(text, i === 0 ? 'accent' : 'fg')]) }
    case 'ls':
      return ls(arg, ctx)
    case 'cat':
    case 'less':
      return cat(arg, ctx)
    case 'open':
      return open(arg, ctx)
    case 'cd':
      return cd(arg, ctx)
    case 'theme':
      return theme(arg, ctx)
    case 'lang':
      return lang(arg, ctx)
    case 'contact':
      return contactLines()
    case 'resume':
      return { lines: [[s(format(ctx.t.terminal.opening, { target: '/resume' }), 'muted')]], effect: { type: 'navigate', to: '/resume' } }
    case 'clear':
      return { lines: [], effect: { type: 'clear' } }
    case 'sudo':
      return say(ctx.t.terminal.sudo, 'warn')
    default:
      return fail(format(ctx.t.terminal.notFound, { cmd: name }))
  }
}
