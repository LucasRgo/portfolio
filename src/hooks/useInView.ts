import { useEffect, useState, type RefObject } from 'react'

/** O elemento está na tela? `amount` é a fração dele que precisa aparecer; `once` para de olhar depois da primeira vez; `ahead` avisa antes (margem em volta da tela). */
export function useInView(ref: RefObject<Element | null>, { once = false, amount = 0, ahead = '0px' }: { once?: boolean; amount?: number; ahead?: string } = {}) {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const eye = new IntersectionObserver(
      (entries) => {
        const inside = entries.at(-1)!.isIntersecting
        setSeen(inside)
        if (inside && once) eye.disconnect()
      },
      { threshold: amount, rootMargin: ahead },
    )
    eye.observe(el)
    return () => eye.disconnect()
  }, [ref, once, amount, ahead])
  return seen
}
