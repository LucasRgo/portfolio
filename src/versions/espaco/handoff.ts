/** O que passa de uma tela para a outra quando um projeto se abre: o nome e a janela saem de onde estavam. */
interface Handoff {
  to: string
  title?: DOMRect
  show?: DOMRect
}
let held: Handoff | null = null
let clear = 0

export function hand(next: Handoff) {
  held = next
  window.clearTimeout(clear)
  clear = window.setTimeout(() => (held = null), 1500)
}
export const handed = (slug: string | undefined) => (held && held.to === slug ? held : null)

/** Leva o elemento de `from` até o lugar dele. */
export function glideFrom(el: HTMLElement | null, from: DOMRect | undefined) {
  if (!el?.animate || !from?.width) return
  const to = el.getBoundingClientRect()
  if (!to.width) return
  el.animate(
    [{ transformOrigin: '0 0', transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.height / to.height > 3 ? 1 : from.width / to.width})` }, { transformOrigin: '0 0', transform: 'none' }],
    { duration: 700, easing: 'cubic-bezier(.2, .8, .2, 1)' },
  )
}
