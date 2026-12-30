import { createContext } from 'react'

/** Quem mostra a cena pode acompanhar o quanto ela já tocou (0 a 1; 1 é uma volta inteira). */
export const SceneClock = createContext<((played: number) => void) | null>(null)
