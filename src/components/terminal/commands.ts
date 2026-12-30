import { agents, channelLabel } from '@/content/agents'
import { portrait } from '@/content/ascii'
import { banner } from '@/content/banner'
import { certs } from '@/content/certs'
import { contact, whatsappUrl } from '@/content/contact'
import { freelance } from '@/content/freelance'
import { lab } from '@/content/lab'
import { GALLERIES, PLAYABLE, galleryFor, videoFor } from '@/content/media'
import { profile } from '@/content/profile'
import { projects } from '@/content/projects'
import { stackGroups } from '@/content/stack'
import { testimonials } from '@/content/testimonials'
import type { L10n } from '@/content/types'
import { ACHIEVEMENTS, progressBar, type AchievementId } from '@/fx/achievements'
import { htmlLang, isLocale, type Locale } from '@/i18n/locale'
import { format, ui, type UIStrings } from '@/i18n/ui'
import { THEMES, isThemeId, themeLabel, type ThemeId } from '@/theme/themes'

/** Nome da máquina no prompt: o @ do Lucas é o Sommelier de Código. */
export const HOST = 'sommelierdecodigo'

export type Tone = 'fg' | 'muted' | 'accent' | 'info' | 'warn' | 'danger' | 'heading'

export interface Segment {
  text: string
  tone?: Tone
  /** Rota interna (react router). */
  to?: string
  /** Link externo ou mailto. */
  href?: string
  /** Comando que roda ao clicar. */
  run?: string
}

export type Line = Segment[]

export type FxName = 'matrix' | 'sl'

export type Effect =
  | { type: 'navigate'; to: string }
  | { type: 'scroll'; id: string }
  | { type: 'theme'; id: ThemeId }
  | { type: 'locale'; locale: Locale }
  | { type: 'clear' }
  | { type: 'media'; slug: string; kind: 'video' | 'gallery' }
  | { type: 'fx'; name: FxName }
  | { type: 'copy'; text: string }
  | { type: 'external'; href: string }
  | { type: 'exit' }

/** Saídas desenhadas como componente (foto, banner, blocos); `lines` continua como versão em texto. */
export type RichId = 'neofetch' | 'mission' | 'home'

export interface CommandResult {
  lines: Line[]
  rich?: RichId
  effect?: Effect
  /** Conquista que o comando destrava. */
  unlock?: AchievementId
}

export interface CommandContext {
  locale: Locale
  t: UIStrings
  theme: ThemeId
  /** Comandos anteriores a este (para `history`). */
  history?: readonly string[]
  /** Semente estavel por execucao (para `fortune` e `theme random`). */
  seed?: number
  now?: Date
  achievements?: readonly AchievementId[]
}

/** Comandos listados no help, na ordem em que aparecem. */
export const COMMANDS = [
  'help',
  'whoami',
  'neofetch',
  'ls',
  'cat',
  'open',
  'play',
  'gallery',
  'agents',
  'top',
  'stack',
  'reviews',
  'certs',
  'cd',
  'theme',
  'lang',
  'contact',
  'email',
  'hire',
  'resume',
  'achievements',
  'history',
  'clear',
  'exit',
] as const
export type CommandName = (typeof COMMANDS)[number]

/** Funcionam, mas ficam fora do help: e graca descobrir. */
export const HIDDEN = ['matrix', 'sl', 'sudo', 'coffee', 'hack', 'cowsay', 'fortune', 'echo', 'date', 'pwd', 'uname', 'man'] as const

const USAGE: Partial<Record<CommandName, string>> = {
  ls: 'ls [dir]',
  agents: 'agents [name]',
  cat: 'cat <file>',
  open: 'open <project>',
  play: 'play <project>',
  gallery: 'gallery <project>',
  cd: 'cd <section>',
  theme: 'theme [name|random]',
  lang: 'lang <pt|en>',
}

export const SECTIONS = ['agents', 'projects', 'sommelier', 'stack', 'freelance', 'testimonials', 'certs', 'lab', 'contact'] as const

const s = (text: string, tone?: Tone, extra: Omit<Segment, 'text' | 'tone'> = {}): Segment => ({ text, tone, ...extra })
const say = (text: string, tone: Tone = 'fg'): CommandResult => ({ lines: [[s(text, tone)]] })
const fail = (text: string): CommandResult => say(text, 'danger')

/** Remove ./, ~/, barra final e extensões conhecidas. */
function clean(arg: string): string {
  return arg
    .replace(/^(\.\/|~\/)+/, '')
    .replace(/\/+$/, '')
    .replace(/\.(md|txt|mp4)$/, '')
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

function nameOf(slug: string, locale: Locale): string {
  const found = findEntry(slug)
  if (!found) return slug
  return (found.kind === 'project' ? found.project.name : found.entry.name)[locale]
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
    lines: [
      [s(t.terminal.helpHeader, 'muted')],
      ...rows.map(([usage, desc]) => [s(usage.padEnd(width), 'accent'), s(desc, 'muted')]),
      [s('')],
      [s(t.terminal.helpFooter, 'muted')],
      [s(t.terminal.helpFun, 'warn')],
    ],
  }
}

function ls(arg: string | undefined, ctx: CommandContext): CommandResult {
  const dir = arg ? clean(arg) : ''
  if (dir === '' || dir === '.' || dir === '~') {
    return {
      rich: 'home',
      lines: [
        [
          s('agents/', 'info', { to: '/#agents' }),
          s('  '),
          s('projects/', 'info', { to: '/#projects' }),
          s('  '),
          s('lab/', 'info', { to: '/#lab' }),
          s('  '),
          s('freelance/', 'info', { to: '/#freelance' }),
          s('  '),
          s('resume.pdf', 'fg', { to: '/resume' }),
          s('  '),
          s('contact.txt'),
          s('  '),
          s('mission.txt'),
        ],
      ],
    }
  }
  if (dir === 'agents' || dir === 'agentes') return agentsCmd(undefined, ctx)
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
  if (name === 'mission.txt' || name === 'mission') return mission(ctx)
  if (name === 'resume.pdf' || name === 'resume') return resume(ctx)
  const found = findEntry(name)
  if (!found) return fail(format(ctx.t.terminal.noSuchFile, { file: arg }))
  const { locale, t } = ctx

  if (found.kind === 'side') {
    const e = found.entry
    const lines: Line[] = [[s(`# ${e.name[locale]}`, 'heading')], [s(e.summary[locale])]]
    if (e.stack.length) lines.push([s(`${t.project.stack}: `, 'muted'), s(e.stack.join(' · '))])
    if (videoFor(e.slug)) lines.push([s('▶ ', 'accent'), s(`play ${e.slug}`, 'accent')])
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
  for (const stat of p.stats ?? []) {
    lines.push([s('  ▸ ', 'accent'), s(`${stat.prefix ?? ''}${stat.value}${stat.suffix ?? ''} `, 'accent'), s(stat.label[locale], 'muted')])
  }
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

function play(arg: string | undefined, ctx: CommandContext): CommandResult {
  if (!arg) {
    return {
      lines: [[s(format(ctx.t.terminal.usage, { usage: USAGE.play! }), 'danger')], [s(PLAYABLE.join('  '), 'accent')]],
    }
  }
  const slug = stripDir(arg)
  if (!findEntry(slug)) return fail(format(ctx.t.terminal.noSuchFile, { file: arg }))
  const name = nameOf(slug, ctx.locale)
  if (!videoFor(slug)) return say(format(ctx.t.terminal.noVideo, { name, slug }), 'warn')
  return { lines: [[s(format(ctx.t.terminal.playing, { name }), 'muted')]], effect: { type: 'media', slug, kind: 'video' } }
}

function gallery(arg: string | undefined, ctx: CommandContext): CommandResult {
  if (!arg) {
    return {
      lines: [[s(format(ctx.t.terminal.usage, { usage: USAGE.gallery! }), 'danger')], [s(GALLERIES.join('  '), 'accent')]],
    }
  }
  const slug = stripDir(arg)
  const special = slug === 'certs' || slug === 'reviews' || slug === 'testimonials'
  if (!special && !findEntry(slug)) return fail(format(ctx.t.terminal.noSuchFile, { file: arg }))
  const name = special ? slug : nameOf(slug, ctx.locale)
  if (!galleryFor(slug)) return say(format(ctx.t.terminal.noGallery, { name, slug }), 'warn')
  return { lines: [[s(format(ctx.t.terminal.opening, { target: name }), 'muted')]], effect: { type: 'media', slug, kind: 'gallery' } }
}

function cd(arg: string | undefined, ctx: CommandContext): CommandResult {
  const target = arg === undefined ? '~' : arg
  if (target === '~' || target === '..' || target === '~/' || target === '/') return { lines: [], effect: { type: 'scroll', id: 'top' } }
  const dir = clean(target)
  if (dir === 'resume') return resume(ctx)
  if (dir === 'reviews') return { lines: [], effect: { type: 'scroll', id: 'testimonials' } }
  if ((SECTIONS as readonly string[]).includes(dir)) return { lines: [], effect: { type: 'scroll', id: dir } }
  const match = /^projects\/([a-z0-9]+)$/.exec(dir)
  if (match && projects.some((p) => p.slug === match[1])) {
    return open(match[1], ctx)
  }
  return fail(format(ctx.t.terminal.noSuchDir, { dir: target }))
}

function pick<T>(items: readonly T[], seed = 0): T {
  return items[Math.abs(Math.floor(seed)) % items.length]!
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
  const id = arg === 'random' ? pick(THEMES.filter((th) => th.id !== ctx.theme), ctx.seed).id : arg
  if (!isThemeId(id)) return fail(format(ctx.t.terminal.themeUnknown, { theme: arg }))
  return { lines: [[s(format(ctx.t.terminal.themeSet, { theme: themeLabel(id) }), 'accent')]], effect: { type: 'theme', id } }
}

function lang(arg: string | undefined, ctx: CommandContext): CommandResult {
  if (!isLocale(arg)) return fail(format(ctx.t.terminal.usage, { usage: USAGE.lang! }))
  return { lines: [[s(ui[arg].terminal.langSet, 'accent')]], effect: { type: 'locale', locale: arg } }
}

function resume(ctx: CommandContext): CommandResult {
  return {
    lines: [[s(format(ctx.t.terminal.opening, { target: '/resume' }), 'muted')]],
    effect: { type: 'navigate', to: '/resume' },
    unlock: 'reader',
  }
}

function mission(ctx: CommandContext): CommandResult {
  return {
    rich: 'mission',
    lines: [...banner('AI AGENTS').map((row) => [s(row, 'accent')]), [s(profile.mission[ctx.locale], 'heading')]],
  }
}

function neofetch(ctx: CommandContext): CommandResult {
  const n = ctx.t.terminal.neofetch
  const title = `lucas@${HOST}`
  const row = (label: string, value: string): Line => [s(`${label}: `, 'accent'), s(value)]
  return {
    rich: 'neofetch',
    lines: [
      ...portrait.map((line) => [s(line, 'accent')]),
      [s('')],
      [s(title, 'heading')],
      [s('-'.repeat(title.length), 'muted')],
      row('os', n.os),
      row('role', `${n.role} @ ${profile.company}`),
      row(n.focusLabel, n.focus),
      row('workflow', n.workflow),
      row('langs', n.langs),
      row('location', profile.location[ctx.locale]),
      row(n.theme, themeLabel(ctx.theme)),
      row(n.locale, htmlLang(ctx.locale)),
      [s('███', 'accent'), s('███', 'info'), s('███', 'warn'), s('███', 'danger'), s('███', 'muted'), s('███', 'fg')],
    ],
  }
}

function top(ctx: CommandContext): CommandResult {
  return {
    lines: [
      [s(ctx.t.terminal.topHeader, 'heading')],
      ...projects.map((p, i) => [
        s(String(100 + i).padEnd(5), 'muted'),
        s(p.slug.padEnd(14), 'accent', { to: `/projects/${p.slug}` }),
        s(p.status ? `● ${p.status.label[ctx.locale]}` : '○', p.status?.tone === 'live' ? 'accent' : 'muted'),
      ]),
    ],
  }
}

function agentsCmd(arg: string | undefined, ctx: CommandContext): CommandResult {
  const { locale, t } = ctx
  const id = arg ? clean(arg).replace(/\.md$/, '') : ''
  if (!id) {
    return {
      lines: [
        [s(t.terminal.agentsHeader, 'heading', { to: '/#agents' })],
        ...agents.map((a) => [
          s(a.id.padEnd(13), 'accent', { run: `agents ${a.id}` }),
          s(a.name[locale].padEnd(22)),
          s(`${String(a.tools.length).padStart(2)} tools  `, 'muted'),
          s(a.channels.map((ch) => channelLabel[ch][locale]).join(' · '), 'info'),
        ]),
        [s(t.terminal.agentsHint, 'muted')],
      ],
    }
  }
  const agent = agents.find((a) => a.id === id)
  if (!agent) return fail(format(t.terminal.noSuchDir, { dir: `agents/${id}` }))
  return {
    lines: [
      [s(`# ${agent.name[locale]}`, 'heading')],
      [s(agent.job[locale])],
      [s(`${t.terminal.agentsChannels}: `, 'muted'), s(agent.channels.map((ch) => channelLabel[ch][locale]).join(' · '), 'info')],
      [s('tools:', 'muted')],
      ...agent.tools.map((tool) => [s('  → ', 'muted'), s(`${tool}()`, 'accent')]),
      [s('⛨ ', 'warn'), s(agent.guard[locale], 'warn')],
    ],
  }
}

function stackTree(ctx: CommandContext): CommandResult {
  const lines: Line[] = [[s(ctx.t.terminal.stackHeader, 'info', { to: '/#stack' })]]
  stackGroups.forEach((group, gi) => {
    const lastGroup = gi === stackGroups.length - 1
    lines.push([s(lastGroup ? '└── ' : '├── ', 'muted'), s(`${group.label[ctx.locale]}/`, 'info')])
    group.items.forEach((item, ii) => {
      const lastItem = ii === group.items.length - 1
      lines.push([s(`${lastGroup ? '    ' : '│   '}${lastItem ? '└── ' : '├── '}`, 'muted'), s(item)])
    })
  })
  return { lines }
}

function reviews(ctx: CommandContext): CommandResult {
  const lines: Line[] = []
  for (const r of testimonials.filter((x) => x.quote).slice(0, 3)) {
    const quote = r.quote![ctx.locale]
    const short = quote.length > 110 ? `${quote.slice(0, 107).trimEnd()}...` : quote
    lines.push([s('★'.repeat(r.rating), 'warn'), s(` ${r.author}`, 'heading'), s(` · ${r.project[ctx.locale]}`, 'muted')])
    lines.push([s(`  “${short}”`)])
  }
  lines.push([s('→ ', 'accent'), s(ctx.t.terminal.reviewsMore, 'accent', { to: '/#testimonials' })])
  return { lines }
}

function certList(ctx: CommandContext): CommandResult {
  return {
    lines: [
      ...certs.map((c) => [s(c.name.padEnd(8), 'accent'), s(`${c.issuer} · `, 'muted'), s(c.topic[ctx.locale])]),
      [s('→ ', 'accent'), s('gallery certs', 'accent')],
    ],
  }
}

function achievementsList(ctx: CommandContext): CommandResult {
  const unlocked = new Set(ctx.achievements ?? [])
  const done = ACHIEVEMENTS.filter((a) => unlocked.has(a.id)).length
  return {
    lines: [
      [
        s(`${progressBar(done, ACHIEVEMENTS.length)} `, 'accent'),
        s(format(ctx.t.terminal.achievementsHeader, { done: String(done), total: String(ACHIEVEMENTS.length) }), 'muted'),
      ],
      ...ACHIEVEMENTS.map((a) =>
        unlocked.has(a.id)
          ? [s('[x] ', 'accent'), s(a.name[ctx.locale], 'heading'), s(` · ${a.hint[ctx.locale]}`, 'muted')]
          : [s('[ ] ', 'muted'), s(ctx.t.terminal.achievementsLocked, 'muted')],
      ),
    ],
  }
}

function historyList(ctx: CommandContext): CommandResult {
  const history = ctx.history ?? []
  if (!history.length) return say(ctx.t.terminal.historyEmpty, 'muted')
  return { lines: history.map((cmd, i) => [s(String(i + 1).padStart(4), 'muted'), s(`  ${cmd}`)]) }
}

function cowsay(message: string): CommandResult {
  const text = message.slice(0, 60)
  const border = '-'.repeat(text.length + 2)
  return {
    lines: [
      [s(` ${border}`)],
      [s(`< ${text} >`)],
      [s(` ${border}`)],
      [s('        \\   ^__^', 'accent')],
      [s('         \\  (oo)\\_______', 'accent')],
      [s('            (__)\\       )\\/\\', 'accent')],
      [s('                ||----w |', 'accent')],
      [s('                ||     ||', 'accent')],
    ],
  }
}

function date(ctx: CommandContext): CommandResult {
  const now = ctx.now ?? new Date()
  const formatted = new Intl.DateTimeFormat(htmlLang(ctx.locale), {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: 'America/Sao_Paulo',
  }).format(now)
  return { lines: [[s(formatted)], [s(ctx.t.terminal.dateFormat, 'muted')]] }
}

export function runCommand(input: string, ctx: CommandContext): CommandResult {
  const raw = input.trim().split(/\s+/).filter(Boolean)
  const [name, ...args] = raw.map((part) => part.toLowerCase())
  if (!name) return { lines: [] }
  const arg = args[0]
  const rawRest = raw.slice(1).join(' ')

  switch (name) {
    case 'help':
      return help(ctx.t)
    case 'man':
      if (arg && (COMMANDS as readonly string[]).includes(arg)) {
        const cmd = arg as CommandName
        return { lines: [[s(USAGE[cmd] ?? cmd, 'accent')], [s(`  ${ctx.t.terminal.help[cmd]}`, 'muted')]] }
      }
      return help(ctx.t)
    case 'whoami':
      return { lines: profile.whoami[ctx.locale].map((text, i) => [s(text, i === 0 ? 'accent' : 'fg')]) }
    case 'neofetch':
    case 'fastfetch':
      return neofetch(ctx)
    case 'ls':
    case 'll':
      return ls(arg, ctx)
    case 'cat':
    case 'less':
      return cat(arg, ctx)
    case 'open':
      return open(arg, ctx)
    case 'play':
      return play(arg, ctx)
    case 'gallery':
      return gallery(arg, ctx)
    case 'top':
    case 'htop':
    case 'ps':
      return top(ctx)
    case 'agents':
    case 'agentes':
      return agentsCmd(arg, ctx)
    case 'stack':
    case 'tree':
      return stackTree(ctx)
    case 'reviews':
    case 'testimonials':
      return reviews(ctx)
    case 'certs':
      return certList(ctx)
    case 'cd':
      return cd(arg, ctx)
    case 'theme':
      return theme(arg, ctx)
    case 'lang':
      return lang(arg, ctx)
    case 'contact':
      return contactLines()
    case 'email':
      return {
        lines: [[s(format(ctx.t.terminal.copied, { email: contact.email }), 'accent')]],
        effect: { type: 'copy', text: contact.email },
        unlock: 'contact',
      }
    case 'hire':
    case 'whatsapp':
      return {
        lines: [[s(ctx.t.terminal.hire, 'accent')]],
        effect: { type: 'external', href: whatsappUrl(contact.whatsapp.message[ctx.locale]) },
        unlock: 'contact',
      }
    case 'resume':
      return resume(ctx)
    case 'achievements':
      return achievementsList(ctx)
    case 'history':
      return historyList(ctx)
    case 'clear':
      return { lines: [], effect: { type: 'clear' } }
    case 'exit':
    case 'logout':
      return { lines: [[s(ctx.t.terminal.exit, 'muted')]], effect: { type: 'exit' } }
    case 'sudo':
      return { ...say(ctx.t.terminal.sudo, 'warn'), unlock: 'root' }
    case 'rm':
      return say(ctx.t.terminal.rmrf, 'warn')
    case 'matrix':
      return { lines: [[s(ctx.t.terminal.matrix, 'accent')]], effect: { type: 'fx', name: 'matrix' }, unlock: 'neo' }
    case 'sl':
      return { lines: [[s(ctx.t.terminal.sl, 'warn')]], effect: { type: 'fx', name: 'sl' }, unlock: 'choo' }
    case 'coffee':
      return say(ctx.t.terminal.coffee, 'warn')
    case 'hack':
      return say(ctx.t.terminal.hack, 'accent')
    case 'fortune':
      return say(pick(ctx.t.terminal.fortunes, ctx.seed), 'info')
    case 'cowsay':
      return cowsay(rawRest || ctx.t.terminal.cowsayDefault)
    case 'echo':
      return say(rawRest)
    case 'date':
      return date(ctx)
    case 'pwd':
      return say('/home/lucas')
    case 'uname':
      return say(`Linux ${HOST} portfolio-v3 x86_64 GNU/Linux`)
    default:
      return fail(format(ctx.t.terminal.notFound, { cmd: name }))
  }
}

/* ---------- Autocompletar (Tab) ---------- */

function commonPrefix(words: string[]): string {
  if (!words.length) return ''
  let prefix = words[0]!
  for (const w of words.slice(1)) {
    while (!w.startsWith(prefix)) prefix = prefix.slice(0, -1)
  }
  return prefix
}

function argCandidates(command: string): string[] {
  const slugs = projects.map((p) => p.slug)
  switch (command) {
    case 'cat':
    case 'less':
      return [...slugs, ...lab.map((l) => l.slug), ...freelance.map((f) => f.slug), 'contact.txt', 'mission.txt', 'resume.pdf']
    case 'open':
      return slugs
    case 'agents':
    case 'agentes':
      return agents.map((a) => a.id)
    case 'play':
      return PLAYABLE
    case 'gallery':
      return GALLERIES
    case 'cd':
      return [...SECTIONS, 'resume', ...slugs.map((slug) => `projects/${slug}`)]
    case 'ls':
      return ['agents', 'projects', 'lab', 'freelance']
    case 'theme':
      return [...THEMES.map((th) => th.id), 'random']
    case 'lang':
      return ['pt', 'en']
    case 'man':
      return [...COMMANDS]
    default:
      return []
  }
}

/**
 * Completa o comando ou o argumento atual. Com uma opcao, completa inteiro (com espaco
 * depois do comando); com varias, estende ate o prefixo comum e devolve as opcoes.
 */
export function complete(input: string): { value: string; options: string[] } {
  const leading = input.replace(/^\s+/, '')
  const parts = leading.split(/\s+/)
  if (parts.length <= 1) {
    const prefix = (parts[0] ?? '').toLowerCase()
    const options = [...COMMANDS, ...HIDDEN].filter((c) => c.startsWith(prefix)).sort()
    if (options.length === 1) return { value: `${options[0]} `, options: [] }
    if (!options.length) return { value: input, options: [] }
    const common = commonPrefix(options)
    return { value: common.length > prefix.length ? common : leading, options: common.length > prefix.length ? [] : options }
  }
  const [command, ...rest] = parts
  const prefix = (rest.at(-1) ?? '').toLowerCase()
  const head = [command!.toLowerCase(), ...rest.slice(0, -1)].join(' ')
  const options = argCandidates(command!.toLowerCase()).filter((c) => c.startsWith(prefix))
  if (options.length === 1) return { value: `${head} ${options[0]}`, options: [] }
  if (!options.length) return { value: input, options: [] }
  const common = commonPrefix(options)
  return {
    value: common.length > prefix.length ? `${head} ${common}` : leading,
    options: common.length > prefix.length ? [] : options,
  }
}
