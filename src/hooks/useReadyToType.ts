import { useEffect, type RefObject } from 'react'

/**
 * Deixa o campo já focado quando a seção dele chega na tela, para a pessoa ver que pode digitar.
 * Foca uma vez por chegada e nunca tira o foco de outro lugar. No toque não foca, para o teclado
 * do celular não subir sozinho. Com o campo vazio, espaço, setas, Home e End seguem rolando a página.
 */
export function useReadyToType(field: RefObject<HTMLInputElement | null>, on = true) {
  useEffect(() => {
    const el = field.current
    if (!on || !el || !window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return
    let timer = 0
    let done = false
    // A seção pode estar na tela e ainda inerte, no meio de uma transição: tenta até conseguir.
    const attempt = () => {
      if (el.closest('[inert]')) done = false
      else if (!done && (!document.activeElement || document.activeElement === document.body) && !window.getSelection()?.toString()) {
        el.focus({ preventScroll: true })
        done = document.activeElement === el
      }
    }
    const seen = new IntersectionObserver(
      ([entry]) => {
        window.clearInterval(timer)
        if (entry!.isIntersecting) {
          attempt()
          timer = window.setInterval(attempt, 250)
        } else {
          done = false
          if (document.activeElement === el) el.blur()
        }
      },
      { threshold: 0.9 },
    )
    seen.observe(el)
    // Quem já passou por aqui com o Tab não é puxado de volta.
    const visited = () => (done = true)
    el.addEventListener('focus', visited)

    const onKey = (e: KeyboardEvent) => {
      if (e.target !== el || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === 'Escape') return el.blur()
      if (el.value) return
      const page = window.innerHeight * 0.85
      const by = { ArrowDown: 80, ArrowUp: -80, ' ': e.shiftKey ? -page : page, Home: -window.scrollY, End: document.documentElement.scrollHeight }[e.key]
      if (by === undefined) return
      e.preventDefault()
      window.scrollBy({ top: by, behavior: e.repeat ? 'instant' : 'auto' })
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearInterval(timer)
      seen.disconnect()
      el.removeEventListener('focus', visited)
      window.removeEventListener('keydown', onKey)
    }
  }, [field, on])
}
