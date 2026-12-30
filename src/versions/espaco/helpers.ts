import { useCallback, useState } from 'react'
import { clamp, lerp } from '../gl'
import { SYSTEM, TILT, planets, center, swing } from './forms'
import type { Places, View } from './places'

/** Centro e lado, em pixels, de onde o robô está. */
export interface Seat {
  x: number
  y: number
  side: number
}
/** No meio da forma: centro da galáxia ou lugar do sol. */
export function seatAt({ width, height }: View, place: Places, form: number): Seat {
  const [x, y, size] = [place[form * 3]!, place[form * 3 + 1]!, place[form * 3 + 2]!]
  return { x: width * (0.5 + x / 2), y: height * (0.5 - y / 2), side: Math.max(48, Math.min(height, width * 1.2) * size * 0.17) }
}
/** No canto, ao alcance do polegar. */
export function seatDock({ width, height }: View): Seat {
  const side = width > 900 ? 84 : 62
  const gap = width > 900 ? 28 : 14
  return { x: width - gap - side / 2, y: height - gap - side / 2, side }
}
export const between = (a: Seat, b: Seat, t: number): Seat => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  side: lerp(a.side, b.side, t),
})
export function sit(el: HTMLElement | null, seat: Seat, seen = 1) {
  if (!el) return
  el.style.opacity = String(seen)
  el.style.width = `${seat.side}px`
  el.style.transform = `translate(${seat.x - seat.side / 2}px, ${seat.y - seat.side / 2}px)`
}

/** A mesma conta do shader, para cada botão cobrir o seu planeta. `--r` é o raio dele em pixels. */
export function seatLabels(els: Array<HTMLElement | null>, { width, height, time }: View, place: Places, seen: number, tilt = TILT) {
  const [px, py, s] = [place[SYSTEM * 3]!, place[SYSTEM * 3 + 1]!, place[SYSTEM * 3 + 2]!]
  els.forEach((el, i) => {
    const p = planets[i] ?? (i === planets.length ? center : undefined)
    if (!el || !p) return
    el.style.opacity = String(clamp(seen))
    el.style.visibility = seen > 0.02 ? 'visible' : 'hidden'
    if (seen <= 0.02) return
    const a = p.angle - swing(time)
    const z = Math.sin(a) * p.radius
    const k = (s * 2.35) / (4.4 - z * Math.cos(tilt) * s)
    const x = Math.cos(a) * p.radius * k + px * (width / height)
    const y = -z * Math.sin(tilt) * k + py
    el.style.setProperty('--r', `${((p.size * k * height) / 2).toFixed(1)}px`)
    el.style.transform = `translate(${(x * height) / 2 + width / 2}px, ${height / 2 - (y * height) / 2}px)`
  })
}

/** No celular as áreas de toque se cruzam: vale o planeta mais perto do dedo, e não o botão que ficou por cima. */
export function nearest(els: Array<HTMLElement | null>, x: number, y: number, fallback: number) {
  let best = fallback
  let least = Infinity
  els.forEach((el, i) => {
    if (!el || el.style.visibility === 'hidden') return
    const { e, f } = new DOMMatrix(getComputedStyle(el).transform)
    const gap = Math.hypot(e - x, f - y) - parseFloat(el.style.getPropertyValue('--r'))
    if (gap < least) [least, best] = [gap, i]
  })
  return best
}

/** Molas dos planetas: passam um pouco do ponto antes de assentar, e por isso parecem responder ao toque. */
export function spring(heat: number[], speed: number[], goal: (i: number) => number, delta: number) {
  const dt = Math.min(delta, 0.033)
  for (let i = 0; i < heat.length; i++) {
    speed[i] = speed[i]! + ((goal(i) - heat[i]!) * 190 - speed[i]! * 13) * dt
    heat[i] = heat[i]! + speed[i]! * dt
  }
}

/** Faz o céu pousar exatamente onde está um elemento da página. */
/** O lugar de uma janela no formato de `Pose.goal`. */
export function goalOver(box: DOMRect, view: View): [number, number, number, number] {
  const at: Places = []
  placeOver(at, 0, box, view)
  return [at[0]!, at[1]!, at[2]!, box.width / box.height]
}
export function placeOver(place: Places, form: number, box: DOMRect, { width, height }: View) {
  place[form * 3] = ((box.left + box.width / 2) / width) * 2 - 1
  place[form * 3 + 1] = 1 - ((box.top + box.height / 2) / height) * 2
  place[form * 3 + 2] = box.height / height / 0.8
}

/** O retrato nasce em ASCII e vira a foto quando o terminal roda o neofetch, como no site atual. */
export function useReveal() {
  const [revealed, setRevealed] = useState(false)
  const onCommand = useCallback((command: string) => {
    if (/^((neo|fast)fetch|cat mission)\b/.test(command)) setRevealed(true)
  }, [])
  return { revealed, onCommand }
}
