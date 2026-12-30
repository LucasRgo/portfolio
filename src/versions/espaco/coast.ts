/** Pausa, em ms, que separa um gesto de rolagem do outro. */
const GAP = 250
/** Nenhuma inércia dura mais do que isto. */
const LONG = 1200

/**
 * Touchpads e rodas soltas continuam rolando depois do gesto. Devolve quem diz se um evento de roda é um gesto
 * novo ou só o resto do que já vinha quando `coast` foi chamado: resto não pausa nem ganha força.
 */
export function coast(began = performance.now()) {
  let last = began
  let force = Infinity
  let over = false
  return (delta: number, now = performance.now()) => {
    const push = Math.abs(delta)
    over ||= now - last > GAP || now - began > LONG || push > force * 1.5 + 8
    last = now
    force = push
    return over
  }
}

/** Mantém a página em `goal` até a pessoa fazer um gesto novo: o resto da rolagem anterior não a tira do lugar. */
export function moor(goal: () => number) {
  const fresh = coast()
  const until = performance.now() + LONG
  let frame = requestAnimationFrame(function hold(now) {
    const top = goal()
    if (Math.abs(top - window.scrollY) > 1) window.scrollTo({ top, behavior: 'instant' })
    if (now < until) frame = requestAnimationFrame(hold)
    else stop()
  })
  const stop = () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('wheel', onWheel)
    for (const name of ['pointerdown', 'touchstart', 'keydown']) window.removeEventListener(name, stop)
  }
  const onWheel = (e: WheelEvent) => fresh(e.deltaY) && stop()
  window.addEventListener('wheel', onWheel, { passive: true })
  for (const name of ['pointerdown', 'touchstart', 'keydown']) window.addEventListener(name, stop, { passive: true })
  return stop
}
