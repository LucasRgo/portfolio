import { describe, expect, it } from 'vitest'
import { LOCALES } from '@/i18n/locale'
import { about } from '@/content/about'
import { SLUGS } from '@/content/slugs'
import { SITE, clip, seoPages, sitemap } from './build'

const metaOf = (html: string, re: RegExp) => re.exec(html)?.[1] ?? ''

describe('páginas para o buscador', () => {
  it('toda página existe nos dois idiomas, com endereço e arquivo próprios', () => {
    expect(seoPages).toHaveLength((4 + SLUGS.length) * LOCALES.length)
    expect(new Set(seoPages.map((p) => p.url)).size).toBe(seoPages.length)
    expect(new Set(seoPages.map((p) => p.file)).size).toBe(seoPages.length)
    expect(seoPages.find((p) => p.id === 'home' && p.locale === 'pt')).toMatchObject({ url: `${SITE}/pt/`, file: 'pt/index.html' })
    expect(seoPages.find((p) => p.id === 'audit' && p.locale === 'en')).toMatchObject({ url: `${SITE}/projects/audit`, file: 'projects/audit.html' })
  })

  it('título e descrição são únicos e cabem no resultado da busca', () => {
    const titles = seoPages.map((p) => metaOf(p.head, /<title>(.*?)<\/title>/))
    const texts = seoPages.map((p) => metaOf(p.head, /name="description" content="(.*?)"/))
    expect(new Set(titles).size).toBe(seoPages.length)
    expect(new Set(texts).size).toBe(seoPages.length)
    for (const title of titles) expect(title.replace(/&amp;/g, '&').length, title).toBeLessThanOrEqual(65)
    for (const text of texts) {
      expect(text.length, text).toBeGreaterThan(70)
      expect(text.length, text).toBeLessThanOrEqual(160)
    }
  })

  it('cada página aponta para si mesma e para a do outro idioma', () => {
    for (const page of seoPages) {
      expect(page.head).toContain(`<link rel="canonical" href="${page.url}">`)
      const pair = seoPages.filter((p) => p.id === page.id)
      for (const p of pair) expect(page.head).toContain(`hreflang="${p.locale === 'pt' ? 'pt-BR' : 'en'}" href="${p.url}"`)
    }
  })

  it('os dados estruturados são JSON válido e falam do Lucas', () => {
    for (const page of seoPages) {
      const data = JSON.parse(metaOf(page.head, /<script type="application\/ld\+json">(.*?)<\/script>/))
      expect(data['@graph'][0]).toMatchObject({ '@type': 'Person', name: 'Lucas R. Goveia' })
    }
  })

  it('o mapa do site lista todas as páginas', () => {
    const xml = sitemap()
    for (const page of seoPages) expect(xml).toContain(`<loc>${page.url}</loc>`)
  })

  it('a página Sobre só cita projetos que existem', () => {
    for (const s of about.services) for (const slug of s.work) expect(SLUGS).toContain(slug)
  })

  it('o corte não parte palavra', () => {
    expect(clip('um dois três', 9)).toBe('um dois…')
    expect(clip('curto')).toBe('curto')
  })
})
