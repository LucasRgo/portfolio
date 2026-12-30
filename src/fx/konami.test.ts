import { describe, expect, it } from 'vitest'
import { KONAMI_LENGTH, konamiStep } from './useKonami'

const run = (keys: string[]) => keys.reduce((pos, key) => konamiStep(pos, key), 0)

describe('código Konami', () => {
  const code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']

  it('a sequência completa chega ao fim', () => {
    expect(run(code)).toBe(KONAMI_LENGTH)
    expect(run(code.map((k) => (k.length === 1 ? k.toUpperCase() : k)))).toBe(KONAMI_LENGTH)
  })

  it('erro no meio reinicia, e um ↑ extra no começo não atrapalha', () => {
    expect(run(['ArrowUp', 'ArrowUp', 'x'])).toBe(0)
    expect(run(['ArrowUp', 'ArrowUp', 'ArrowUp', ...code.slice(2)])).toBe(KONAMI_LENGTH)
  })
})
