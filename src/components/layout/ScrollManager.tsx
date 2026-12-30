import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Topo ao trocar de rota; rola até a âncora quando a URL tem #hash. A página nova entra
 * depois da animação de saída da anterior, então a âncora é procurada por alguns quadros.
 */
export function ScrollManager() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
      return
    }
    const id = decodeURIComponent(hash.slice(1))
    let tries = 0
    let timer = 0
    const seek = () => {
      const el = document.getElementById(id)
      if (el) {
        el.scrollIntoView({ block: 'start' })
        return
      }
      if (tries++ < 20) timer = window.setTimeout(seek, 50)
      else window.scrollTo(0, 0)
    }
    seek()
    return () => window.clearTimeout(timer)
  }, [pathname, hash])

  return null
}
