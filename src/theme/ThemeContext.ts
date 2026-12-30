import { createContext } from 'react'
import type { ThemeId } from './themes'

export interface ThemeOrigin {
  x: number
  y: number
}

export interface ThemeContextValue {
  theme: ThemeId
  /** `origin` e o ponto de onde a troca se espalha (View Transition em circulo). */
  setTheme: (theme: ThemeId, origin?: ThemeOrigin) => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)
