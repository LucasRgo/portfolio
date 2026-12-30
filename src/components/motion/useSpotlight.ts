import { useCallback, type PointerEvent } from 'react'

/** Grava a posição do ponteiro em --mx/--my para o brilho que segue o mouse (.spotlight). */
export function useSpotlight<T extends HTMLElement>() {
  return useCallback((e: PointerEvent<T>) => {
    const el = e.currentTarget
    const box = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - box.left}px`)
    el.style.setProperty('--my', `${e.clientY - box.top}px`)
  }, [])
}
