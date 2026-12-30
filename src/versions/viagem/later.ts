import { onDemand } from '@/onDemand'

/** Partes da viagem que esperam a abertura, ou chegam antes dela quando o destino é um projeto. */
export const Terminal = onDemand(() => import('@/components/terminal/Terminal').then((m) => m.Terminal))
export const Flight = onDemand(() => import('./Flight').then((m) => m.Flight))
