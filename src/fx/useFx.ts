import { useContext } from 'react'
import { FxContext, type FxContextValue } from './FxContext'

const noop = () => {}

/** Sem provider (testes de componente isolado), os efeitos viram no-op. */
const FALLBACK: FxContextValue = {
  achievements: [],
  unlock: noop,
  toast: noop,
  openMedia: noop,
  play: noop,
  openTerminal: noop,
  closeTerminal: noop,
  terminalOpen: false,
  visitCase: noop,
}

export function useFx(): FxContextValue {
  return useContext(FxContext) ?? FALLBACK
}
