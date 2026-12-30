import { useCallback, useContext, useEffect, useRef, useState, type RefObject } from 'react'
import { useInView } from '@/hooks/useInView'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { SceneClock } from './clock'

export interface Timeline {
  ref: RefObject<HTMLDivElement | null>
  /** Plano atual. */
  shot: number
  /** Progresso dentro do plano, de 0 a 1. */
  t: number
  /** Voltas completas desde que a cena entrou. */
  cycle: number
  playing: boolean
  paused: boolean
  reduced: boolean
  toggle: () => void
  /** Segundos desde o começo do plano `i` (negativo antes dele; segue contando depois). */
  since: (i: number) => number
  /** Duração do plano `i`, em segundos. */
  length: (i: number) => number
}

/** Espera antes de tocar: a janela do projeto termina de chegar. */
const HOLD = 350
/** Quanto o último plano ainda aparece saindo, já na volta seguinte. */
const TAIL = 600

/**
 * Relógio de uma cena. Toca do começo sempre que a cena fica de frente (`active`) e na tela; fora
 * disso fica parada no primeiro quadro, sem gastar nada. O ponteiro não interfere: quem rola a
 * página costuma estar com o cursor em cima da cena. Com movimento reduzido, mostra parado o fim do
 * plano `still`.
 */
export function useTimeline(durations: number[], active = true, still = durations.length - 1): Timeline {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.5 })
  const reduced = usePrefersReducedMotion()
  const [clock, setClock] = useState(0)
  const [paused, setPaused] = useState(false)
  const on = inView && active && !reduced
  const playing = on && !paused

  useEffect(() => {
    if (!on) return
    return () => {
      setClock(0)
      setPaused(false)
    }
  }, [on])

  useEffect(() => {
    if (!playing) return
    let last = performance.now()
    let skip = false
    const small = window.innerWidth < 768
    let frame = requestAnimationFrame(function tick(now) {
      // o primeiro timestamp pode ser anterior ao efeito; aba escondida não conta como tempo
      const dt = Math.min(100, Math.max(0, now - last))
      frame = requestAnimationFrame(tick)
      // No celular ou em quadro lento, a cena anda um sim, um não, e a rolagem fica com a sobra.
      skip = (small || dt > 24) && dt < 45 && !skip
      if (skip) return
      last = now
      setClock((c) => c + dt)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing])

  const report = useContext(SceneClock)
  const length = durations.reduce((a, b) => a + b, HOLD)
  useEffect(() => {
    if (playing) report?.(clock / length)
  }, [clock, length, playing, report])

  const toggle = useCallback(() => setPaused((p) => !p), [])

  const total = durations.reduce((a, b) => a + b, 0)
  const startOf = (i: number) => durations.slice(0, i).reduce((a, b) => a + b, 0)
  const elapsed = reduced ? startOf(still) + durations[still]! - 1 : Math.max(0, clock - HOLD)
  const cycle = Math.floor(elapsed / total)
  const pos = elapsed % total
  const shot = Math.max(0, durations.findIndex((d, i) => pos < startOf(i) + d))

  return {
    ref,
    shot,
    t: (pos - startOf(shot)) / durations[shot]!,
    cycle,
    playing,
    paused,
    reduced,
    toggle,
    since: (i) => (pos - startOf(i) + (cycle > 0 && i === durations.length - 1 && pos < TAIL ? total : 0)) / 1000,
    length: (i) => durations[i]! / 1000,
  }
}

/** Fatia do progresso: 0 antes de `from`, 1 depois de `to`, linear no meio. */
export function span(t: number, from: number, to: number): number {
  if (t <= from) return 0
  if (t >= to) return 1
  return (t - from) / (to - from)
}

/** Chega rápido e assenta. */
export const ease = (p: number) => 1 - (1 - p) ** 3
/** Acelera e freia, para o que atravessa a tela. */
export const glide = (p: number) => p * p * (3 - 2 * p)

/** Opacidade do que abre a cena fora de um `Act`: pronto na chegada, surge de novo a cada volta. */
export const opening = (tl: Timeline) => (tl.cycle === 0 || tl.shot > 0 ? 1 : ease(span(tl.since(0), 0.2, 0.6)))
