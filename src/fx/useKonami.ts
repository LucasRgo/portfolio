import { useEffect, useRef } from 'react'

const SEQUENCE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']

/** Posicao na sequencia apos `key`: o maior sufixo do que foi digitado que ainda e prefixo do codigo. */
export function konamiStep(position: number, key: string): number {
  const k = key.length === 1 ? key.toLowerCase() : key
  const typed = [...SEQUENCE.slice(0, position), k]
  for (let len = Math.min(typed.length, SEQUENCE.length); len > 0; len--) {
    const suffix = typed.slice(typed.length - len)
    if (suffix.every((v, i) => v === SEQUENCE[i])) return len
  }
  return 0
}

export const KONAMI_LENGTH = SEQUENCE.length

export function useKonami(onUnlock: () => void) {
  const position = useRef(0)
  const callback = useRef(onUnlock)
  callback.current = onUnlock

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      position.current = konamiStep(position.current, e.key)
      if (position.current === KONAMI_LENGTH) {
        position.current = 0
        callback.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}
