import { describe, expect, it } from 'vitest'
import { baseOf } from './base'
import { DEFAULT_LOCALE, detectLocale, htmlLang, isLocale, resolveInitialLocale } from './locale'

describe('detectLocale', () => {
  it('usa portugues quando o navegador prefere pt', () => {
    expect(detectLocale(['pt-BR', 'en-US'])).toBe('pt')
    expect(detectLocale(['pt'])).toBe('pt')
    expect(detectLocale(['PT-pt'])).toBe('pt')
  })

  it('usa ingles para navegadores em ingles', () => {
    expect(detectLocale(['en-US'])).toBe('en')
  })

  it('escolhe o primeiro idioma suportado na ordem de preferencia', () => {
    expect(detectLocale(['es-ES', 'pt-BR', 'en'])).toBe('pt')
    expect(detectLocale(['fr', 'en-GB', 'pt-BR'])).toBe('en')
  })

  it('cai no idioma padrao quando nada e suportado ou a lista e vazia', () => {
    expect(detectLocale(['de-DE'])).toBe(DEFAULT_LOCALE)
    expect(detectLocale([])).toBe(DEFAULT_LOCALE)
    expect(detectLocale(undefined)).toBe(DEFAULT_LOCALE)
  })
})

describe('resolveInitialLocale', () => {
  it('prefere a escolha manual persistida', () => {
    expect(resolveInitialLocale({ stored: 'pt', languages: ['en-US'] })).toBe('pt')
    expect(resolveInitialLocale({ stored: 'en', languages: ['pt-BR'] })).toBe('en')
  })

  it('ignora valores persistidos invalidos e detecta pelo navegador', () => {
    expect(resolveInitialLocale({ stored: 'fr', languages: ['pt-BR'] })).toBe('pt')
    expect(resolveInitialLocale({ stored: null, languages: ['en-US'] })).toBe('en')
  })

  it('o endereço em português abre em português, salvo escolha manual', () => {
    expect(resolveInitialLocale({ stored: null, languages: ['en-US'], portuguese: true })).toBe('pt')
    expect(resolveInitialLocale({ stored: 'en', languages: ['pt-BR'], portuguese: true })).toBe('en')
    expect(['/pt', '/pt/', '/pt/projects'].map(baseOf)).toEqual(['/pt', '/pt', '/pt'])
    expect(['/', '/projects', '/ptx'].map(baseOf)).toEqual(['', '', ''])
  })
})

describe('helpers', () => {
  it('valida locales', () => {
    expect(isLocale('pt')).toBe(true)
    expect(isLocale('en')).toBe(true)
    expect(isLocale('es')).toBe(false)
    expect(isLocale(undefined)).toBe(false)
  })

  it('mapeia o atributo lang do html', () => {
    expect(htmlLang('pt')).toBe('pt-BR')
    expect(htmlLang('en')).toBe('en')
  })
})
