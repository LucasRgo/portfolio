import { describe, expect, it } from 'vitest'
import { LEVELS, governor } from './power'

const run = (fps: (level: number) => number, frames = 600) => {
  const power = governor(() => {})
  let level = 0
  for (let i = 0; i < frames; i++) level = power.step(1 / fps(level))
  return level
}

describe('qualidade do céu', () => {
  it('fica no máximo quando os quadros são lisos', () => {
    expect(run(() => 60)).toBe(0)
  })

  it('desce só até a rolagem ficar lisa', () => {
    expect(run((level) => [25, 36, 58, 60][level]!)).toBe(2)
  })

  it('aparelho muito fraco fica no degrau mais leve', () => {
    expect(run((level) => [8, 11, 15, 22][level]!)).toBe(LEVELS.length - 1)
  })

  it('trava de 30 quadros da economia de bateria não tira qualidade', () => {
    expect(run(() => 30)).toBe(0)
  })

  it('sem placa de vídeo começa e fica no mais leve', () => {
    const power = governor(() => {}, true)
    for (let i = 0; i < 300; i++) power.step(1 / 60)
    expect(power.step(1 / 60)).toBe(LEVELS.length - 1)
  })

  it('ignora os quadros da carga', () => {
    const power = governor(() => {})
    for (let i = 0; i < 300; i++) power.step(0.1, true)
    expect(power.step(1 / 60)).toBe(0)
  })
})
