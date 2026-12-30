import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'

/** Com a janela aberta, o Tab não chega à página de trás; fechada, o foco volta para quem a abriu. */
export function useModal(dialog: RefObject<HTMLElement | null>, open: boolean) {
  const opener = useRef<HTMLElement | null>(null)
  useLayoutEffect(() => {
    const node = dialog.current
    if (!open || !node?.parentElement) return
    if (!node.contains(document.activeElement)) opener.current = document.activeElement as HTMLElement | null
    const behind = [...node.parentElement.children].filter((el) => el !== node && !el.matches('[inert], [aria-hidden="true"], [role="status"], [aria-live]'))
    behind.forEach((el) => el.setAttribute('inert', ''))
    return () => behind.forEach((el) => el.removeAttribute('inert'))
  }, [dialog, open])
  // Depois da pintura: durante a troca, o React devolveria o foco ao botão da janela que sai.
  useEffect(() => {
    if (open) return () => opener.current?.focus?.({ preventScroll: true })
  }, [open])
}
