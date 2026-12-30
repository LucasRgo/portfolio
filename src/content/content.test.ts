import { describe, expect, it } from 'vitest'
import { freelance } from './freelance'
import { lab } from './lab'
import { hasPlaceholder, splitPlaceholders } from './placeholder'
import { getProject, projects } from './projects'
import { SLUGS } from './slugs'

function collectL10n(value: unknown, path: string, out: Array<{ path: string; pt: unknown; en: unknown }>) {
  if (Array.isArray(value)) {
    value.forEach((v, i) => collectL10n(v, `${path}[${i}]`, out))
  } else if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>
    if ('pt' in obj && 'en' in obj) out.push({ path, pt: obj.pt, en: obj.en })
    for (const [k, v] of Object.entries(obj)) collectL10n(v, `${path}.${k}`, out)
  }
}

describe('conteúdo', () => {
  const all = [...projects, ...freelance, ...lab]

  it('slugs são únicos e seguros para URL, sem hífen', () => {
    const slugs = all.map((p) => p.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+$/)
  })

  it('a lista curta de endereços acompanha os projetos', () => {
    expect(SLUGS).toEqual(projects.map((p) => p.slug))
  })

  it('todo texto localizado tem versão PT e EN preenchidas', () => {
    const entries: Array<{ path: string; pt: unknown; en: unknown }> = []
    collectL10n(all, 'content', entries)
    expect(entries.length).toBeGreaterThan(50)
    for (const e of entries) {
      for (const lang of ['pt', 'en'] as const) {
        const v = e[lang]
        const ok = Array.isArray(v) ? v.length > 0 && v.every((s) => typeof s === 'string' && s.trim()) : typeof v === 'string' && v.trim()
        expect(ok, `${e.path}.${lang} vazio`).toBeTruthy()
      }
    }
  })

  it('a ordem de destaque segue o briefing', () => {
    expect(projects.map((p) => p.slug)).toEqual([
      'oithaisa',
      'qualityai',
      'growthflix',
      'audit',
      'agendai',
      'detection',
      'paraplace',
    ])
  })

  it('getProject encontra pelo slug e devolve undefined para slug desconhecido', () => {
    expect(getProject('oithaisa')?.name.pt).toBe('OiThaísa')
    expect(getProject('nope')).toBeUndefined()
    expect(getProject(undefined)).toBeUndefined()
  })

  it('diagramas só ligam nós e grupos que existem', () => {
    for (const p of projects) {
      if (!p.diagram) continue
      const ids = new Set([...p.diagram.nodes.map((n) => n.id), ...(p.diagram.groups ?? []).map((g) => g.id)])
      for (const e of p.diagram.edges) {
        expect(ids.has(e.from), `${p.slug}: ${e.from}`).toBe(true)
        expect(ids.has(e.to), `${p.slug}: ${e.to}`).toBe(true)
      }
    }
  })

  it('não há métrica genérica de performance sem fonte (ex.: +77%)', () => {
    expect(JSON.stringify(all)).not.toMatch(/77\s*%/)
  })
})

describe('placeholders', () => {
  it('detecta e separa marcadores [PREENCHER]', () => {
    expect(hasPlaceholder('stack: [PREENCHER: stack]')).toBe(true)
    expect(hasPlaceholder('Go, Redis')).toBe(false)
    expect(splitPlaceholders('a [PREENCHER: x] b')).toEqual([
      { text: 'a ', placeholder: false },
      { text: '[PREENCHER: x]', placeholder: true },
      { text: ' b', placeholder: false },
    ])
  })

  it('nenhum conteúdo publicado tem marcador pendente', () => {
    expect(hasPlaceholder(JSON.stringify([projects, freelance, lab]))).toBe(false)
  })

  it('números de destaque são inteiros não negativos com rótulo nos dois idiomas', () => {
    for (const p of projects) {
      for (const stat of p.stats ?? []) {
        expect(Number.isInteger(stat.value) && stat.value >= 0, `${p.slug}: ${stat.value}`).toBe(true)
        expect(stat.label.pt && stat.label.en).toBeTruthy()
      }
    }
  })
})
