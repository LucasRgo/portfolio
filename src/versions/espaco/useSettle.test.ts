import { describe, expect, it } from 'vitest'
import { pullFor, type Pull } from './useSettle'

const pulls: Pull[] = [[400, 1000, 1000, 50], [2800, 3000, 3000, null]]

describe('pullFor', () => {
  it('não mexe onde há texto para ler', () => {
    expect(pullFor(300, 1, pulls)).toBeNull()
    expect(pullFor(1500, -1, pulls)).toBeNull()
  })
  it('num trecho vazio, segue no sentido da rolagem', () => {
    expect(pullFor(600, 1, pulls)).toBe(1000)
    expect(pullFor(600, -1, pulls)).toBe(50)
  })
  it('perto de uma tela, só encaixa quem está chegando', () => {
    expect(pullFor(2900, 1, pulls)).toBe(3000)
    expect(pullFor(2900, -1, pulls)).toBeNull()
  })
})
