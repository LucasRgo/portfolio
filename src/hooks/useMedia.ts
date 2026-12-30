import { useEffect, useState } from 'react'

const read = (query: string) => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(query).matches

/** Se a tela atende à `query` agora, e a cada mudança. */
export function useMedia(query: string): boolean {
  const [matches, setMatches] = useState(() => read(query))
  useEffect(() => {
    const list = window.matchMedia(query)
    const onChange = () => setMatches(list.matches)
    list.addEventListener?.('change', onChange)
    return () => list.removeEventListener?.('change', onChange)
  }, [query])
  return matches
}
