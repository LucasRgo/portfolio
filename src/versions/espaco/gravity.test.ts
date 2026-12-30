import { afterEach, describe, expect, it, vi } from 'vitest'
import { FADE, WAVES, gravity } from './gravity'

const send = (name: string, init: object = {}, target: EventTarget = document.body) =>
  target.dispatchEvent(Object.assign(new MouseEvent(name, { bubbles: true, clientX: 500, clientY: 250 }), { pointerType: 'mouse' }, init))
let g: ReturnType<typeof gravity>
// O jsdom não mede a página.
Object.defineProperty(document.documentElement, 'clientWidth', { value: 1000 })
const run = (seconds: number) => {
  for (let t = 0; t < seconds; t += 0.016) g.step(0.016, 1000, 500)
}
const live = () => Array.from({ length: WAVES }, (_, i) => g.now.waves.slice(i * 4, i * 4 + 4)).filter((w) => w[2]! < FADE)
afterEach(() => {
  g.stop()
  document.body.innerHTML = ''
})

describe('gravity', () => {
  it('sem ponteiro não há atração, e o toque só responde a um clique de verdade', () => {
    g = gravity()
    send('pointermove', { pointerType: 'touch' })
    send('pointerdown', { pointerType: 'touch' })
    send('pointerup', { pointerType: 'touch' })
    run(0.5)
    expect([g.now.lens, live().length]).toEqual([0, 0])
    send('click', { pointerType: 'touch' })
    expect(live()).toHaveLength(1)
  })
  it('clicar solta uma onda no ponto, que depois se apaga', () => {
    g = gravity()
    run(0.02)
    send('pointerdown')
    send('pointerup')
    expect(live()[0]![0]).toBeCloseTo(0)
    expect(live()[0]![1]).toBeCloseTo(0)
    run(FADE + 0.1)
    expect(live()).toHaveLength(0)
  })
  it('segurar carrega e solta uma onda mais forte', () => {
    g = gravity()
    send('pointerdown')
    send('pointerup')
    const tap = live()[0]![3]!
    send('pointerdown')
    send('mousedown')
    run(2)
    expect(g.now.charge).toBe(1)
    send('pointerup')
    expect(Math.max(...live().map((w) => w[3]!))).toBeGreaterThan(tap * 2)
    run(1)
    expect(g.now.charge).toBeLessThan(0.01)
  })
  it('arrastar não seleciona nada e continua valendo por cima de um botão', () => {
    g = gravity()
    const button = document.body.appendChild(document.createElement('button'))
    send('pointerdown')
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    document.body.dispatchEvent(down)
    expect(down.defaultPrevented).toBe(true)
    run(0.5)
    const before = g.now.charge
    send('pointerover', {}, button)
    run(0.5)
    expect(g.now.charge).toBeGreaterThan(before)
    send('pointerup', {}, button)
    expect(live()).toHaveLength(1)
  })
  it('arrastar a partir de um botão é do céu e não clica nele; clicar continua clicando', () => {
    g = gravity()
    const click = vi.fn()
    const button = document.body.appendChild(document.createElement('button'))
    button.addEventListener('click', click)
    send('pointerdown', {}, button)
    send('mousedown', {}, button)
    window.dispatchEvent(Object.assign(new MouseEvent('pointermove', { clientX: 600, clientY: 250, buttons: 1 }), { pointerType: 'mouse' }))
    run(0.5)
    expect(g.now.charge).toBeGreaterThan(0)
    send('pointerup', {}, button)
    send('click', {}, button)
    expect(click).not.toHaveBeenCalled()
    send('pointerdown', {}, button)
    send('mousedown', {}, button)
    send('pointerup', {}, button)
    send('click', {}, button)
    expect(click).toHaveBeenCalledOnce()
  })
  it('sobre um botão monta a moldura e não carrega', () => {
    g = gravity()
    const button = document.body.appendChild(document.createElement('button'))
    button.getBoundingClientRect = () => new DOMRect(450, 225, 100, 50)
    send('pointermove', {}, button)
    send('pointerover', {}, button)
    send('pointerdown', {}, button)
    send('mousedown', {}, button)
    run(1)
    expect(g.now.snug).toBe(1)
    expect(g.now.box[2]).toBeCloseTo(114 / 500)
    expect(g.now.charge).toBe(0)
    button.remove()
    run(1)
    expect(g.now.snug).toBe(0)
  })
})
