import { describe, expect, it } from 'vitest'
import { ACHIEVEMENTS, caseAchievements, parseStored, parseStringList, progressBar } from './achievements'

describe('conquistas', () => {
  it('ids são únicos e todo nome e dica tem PT e EN', () => {
    const ids = ACHIEVEMENTS.map((a) => a.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const a of ACHIEVEMENTS) {
      expect(a.name.pt && a.name.en && a.hint.pt && a.hint.en).toBeTruthy()
    }
  })

  it('lê o armazenamento de forma tolerante', () => {
    expect(parseStored(null)).toEqual([])
    expect(parseStored('não é json')).toEqual([])
    expect(parseStored('{"a":1}')).toEqual([])
    expect(parseStored('["hello","inventada","hello","neo"]')).toEqual(['hello', 'neo'])
    expect(parseStringList('["audit","audit",3,"agendai"]')).toEqual(['audit', 'agendai'])
  })

  it('desenha a barra de progresso', () => {
    expect(progressBar(0, 4, 8)).toBe('[--------]')
    expect(progressBar(2, 4, 8)).toBe('[####----]')
    expect(progressBar(9, 4, 8)).toBe('[########]')
    expect(progressBar(1, 0, 4)).toBe('[----]')
  })

  it('cases lidos destravam Explorador e Leu tudo', () => {
    expect(caseAchievements(2, 7)).toEqual([])
    expect(caseAchievements(3, 7)).toEqual(['explorer'])
    expect(caseAchievements(7, 7)).toEqual(['explorer', 'completionist'])
  })
})
