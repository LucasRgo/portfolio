import { createContext } from 'react'

/** A home anterior continua no ar aqui, fora dos links do site. */
export const CLASSIC_HOME = '/v/classica'

/** Para onde "início" leva: cada visual do site mantém a pessoa dentro dele. */
export const HomeContext = createContext(CLASSIC_HOME)
