import { useEffect, useRef } from 'react'
import { clamp, smooth } from '../gl'

/** Trecho em que a página pode deslizar sozinha, e até onde: descendo e subindo (null: fica onde está). */
export type Pull = [from: number, to: number, down: number | null, up: number | null]

/** Onde a página deve parar, ou null para não mexer nela. */
export function pullFor(y: number, way: number, pulls: Pull[]) {
  const pull = pulls.find(([from, to]) => y > from + 2 && y < to - 2)
  return pull ? (way > 0 ? pull[2] : pull[3]) : null
}

const KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '])

/**
 * Quando a pessoa solta a rolagem num trecho sem nada para ler, a página desliza até a próxima tela, no sentido em
 * que ela ia. Onde há texto, a página fica parada e devolve `calm`: quem termina a transição são os caracteres.
 * Qualquer gesto devolve o comando na hora.
 */
export function useSettle(pulls: () => Pull[], off: boolean) {
  const calm = useRef(true)
  useEffect(() => {
    if (off) return
    const native = 'onscrollend' in window
    let [last, way, timer, frame, held] = [window.scrollY, 1, 0, 0, false]

    const settle = () => {
      if (held || frame) return
      // Com o teclado do celular aberto, quem manda é o campo.
      if (window.visualViewport && window.visualViewport.height * window.visualViewport.scale < window.innerHeight * 0.8) return
      const from = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      const wish = pullFor(from, way, pulls())
      const goal = wish === null ? from : clamp(wish, 0, max)
      calm.current = Math.abs(goal - from) < 2
      if (calm.current) return
      const time = clamp(0.35 + (Math.abs(goal - from) / window.innerHeight) * 0.75, 0.45, 1.5) * 1000
      const start = performance.now()
      const step = (now: number) => {
        const q = clamp((now - start) / time)
        window.scrollTo({ top: from + (goal - from) * smooth(0, 1, q), behavior: 'instant' })
        frame = q < 1 ? requestAnimationFrame(step) : 0
      }
      frame = requestAnimationFrame(step)
    }
    const arm = (wait: number) => {
      window.clearTimeout(timer)
      timer = window.setTimeout(settle, wait)
    }
    const onScroll = () => {
      const y = window.scrollY
      if (!frame && y !== last) {
        calm.current = false
        way = Math.sign(y - last)
        // Sem `scrollend`, o fim é a falta de movimento.
        arm(native ? 700 : 200)
      }
      last = y
    }
    const onEnd = () => !frame && arm(110)
    const stop = () => {
      if (!frame) return
      cancelAnimationFrame(frame)
      frame = 0
      arm(400)
    }
    const onKey = (e: KeyboardEvent) => KEYS.has(e.key) && stop()
    const grab = () => {
      held = true
      stop()
    }
    const free = (e: TouchEvent) => {
      held = e.touches.length > 0
      arm(native ? 400 : 200)
    }
    const quiet = { passive: true }
    window.addEventListener('scroll', onScroll, quiet)
    window.addEventListener('scrollend', onEnd)
    window.addEventListener('wheel', stop, quiet)
    window.addEventListener('pointerdown', stop, quiet)
    window.addEventListener('touchstart', grab, quiet)
    window.addEventListener('touchend', free, quiet)
    window.addEventListener('touchcancel', free, quiet)
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(timer)
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('scrollend', onEnd)
      window.removeEventListener('wheel', stop)
      window.removeEventListener('pointerdown', stop)
      window.removeEventListener('touchstart', grab)
      window.removeEventListener('touchend', free)
      window.removeEventListener('touchcancel', free)
      window.removeEventListener('keydown', onKey)
    }
  }, [pulls, off])
  return calm
}
