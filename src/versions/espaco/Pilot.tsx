import type { ReactNode, Ref } from 'react'
import { Face } from './Face'

/** O robô da marca, solto na tela: é ele, e não uma barra, que leva às seções. A posição vem da `pose`. */
export function Pilot({
  ref,
  open,
  label,
  onClick,
  children,
}: {
  ref: Ref<HTMLButtonElement>
  open: boolean
  label: string
  onClick: () => void
  children?: ReactNode
}) {
  return (
    <button ref={ref} type="button" className="es-pilot" aria-expanded={open} aria-label={label} onClick={onClick}>
      <Face />
      {children}
    </button>
  )
}
