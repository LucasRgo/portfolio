import { describe, expect, it } from 'vitest'
import { coast } from './coast'

describe('coast', () => {
  it('o resto da rolagem, que só enfraquece, não é um gesto', () => {
    const fresh = coast(0)
    expect([40, 30, 18, 9, 4, 1].map((d, i) => fresh(d, 20 + i * 16))).toEqual(Array(6).fill(false))
  })
  it('depois de uma pausa, é um gesto novo', () => {
    const fresh = coast(0)
    expect(fresh(20, 16)).toBe(false)
    expect(fresh(20, 400)).toBe(true)
  })
  it('ganhar força no meio também é um gesto novo, e dali em diante tudo vale', () => {
    const fresh = coast(0)
    fresh(6, 16)
    expect(fresh(60, 32)).toBe(true)
    expect(fresh(3, 48)).toBe(true)
  })
  it('sem roda por perto, a primeira já vale', () => {
    expect(coast(0)(100, 900)).toBe(true)
  })
})
