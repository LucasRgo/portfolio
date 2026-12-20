import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { contrastRatio, parseThemeCss } from './contrast'
import { DEFAULT_THEME, THEMES } from './themes'

const css = readFileSync(resolve(__dirname, '../styles/themes.css'), 'utf8')
const palettes = parseThemeCss(css)

describe('temas', () => {
  it('todo tema listado tem paleta no css e o padrao e o Sommelier verde', () => {
    expect(DEFAULT_THEME).toBe('sommelier')
    for (const theme of THEMES) {
      expect(palettes[theme.id], theme.id).toBeDefined()
    }
  })

  it.each(THEMES.map((t) => t.id))('%s respeita contraste AA (4.5:1) para texto', (id) => {
    const p = palettes[id]!
    const pairs: Array<[string, string, string]> = [
      ['fg', 'bg', 'texto'],
      ['fg', 'surface', 'texto em card'],
      ['fg', 'elevated', 'texto em elevado'],
      ['muted', 'bg', 'texto secundario'],
      ['muted', 'surface', 'texto secundario em card'],
      ['muted', 'elevated', 'texto secundario em elevado'],
      ['accent', 'bg', 'destaque'],
      ['accent', 'surface', 'destaque em card'],
      ['accent-fg', 'accent', 'texto sobre destaque'],
      ['info', 'surface', 'info no terminal'],
      ['warn', 'surface', 'placeholder'],
      ['danger', 'surface', 'erro no terminal'],
    ]
    for (const [fg, bg, label] of pairs) {
      const ratio = contrastRatio(p[fg]!, p[bg]!)
      expect(ratio, `${id}: ${label} (${fg} sobre ${bg}) = ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(4.5)
    }
  })
})

describe('contrastRatio', () => {
  it('calcula a razao WCAG', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 0)
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 1)
  })
})
