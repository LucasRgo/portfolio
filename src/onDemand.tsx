import { Suspense, lazy, useState, type ComponentType, type ReactNode } from 'react'

/**
 * Um componente que só vem do servidor quando é preciso. `preload` busca antes da hora; se ele já
 * chegou, a primeira pintura sai completa, sem passar pelo vazio.
 */
export function onDemand<P extends object>(load: () => Promise<ComponentType<P>>, waiting: ReactNode = null) {
  let ready: ComponentType<P> | undefined
  const preload = () =>
    load().then((piece) => {
      ready = piece
    })
  const Later = lazy(() => load().then((piece) => ({ default: piece as ComponentType<object> }))) as unknown as ComponentType<P>
  function OnDemand(props: P) {
    // Decidido na montagem: trocar no meio do caminho montaria a peça de novo.
    const [Now] = useState(() => ready)
    if (Now) return <Now {...props} />
    return (
      <Suspense fallback={waiting}>
        <Later {...props} />
      </Suspense>
    )
  }
  return Object.assign(OnDemand, { preload, arrived: () => !!ready })
}

const AFTER = 1200

/** Chama `run` quando a página já carregou e sobrou tempo, ou no primeiro gesto de quem visita. */
export function whenIdle(run: () => void, after = AFTER) {
  // `scroll` não serve: a própria página rola sozinha quando chega num destino marcado.
  const gestures = ['wheel', 'touchmove', 'pointerdown', 'keydown'] as const
  let timer = 0
  let idle = 0
  const stop = () => {
    window.clearTimeout(timer)
    window.cancelIdleCallback?.(idle)
    window.removeEventListener('load', wait)
    gestures.forEach((name) => window.removeEventListener(name, go))
  }
  const go = () => {
    stop()
    run()
  }
  const wait = () => {
    // A abertura termina de se escrever antes de qualquer outra coisa pedir rede ou processador.
    timer = window.setTimeout(() => {
      if (window.requestIdleCallback) idle = window.requestIdleCallback(go, { timeout: 2000 })
      else go()
    }, after)
  }
  gestures.forEach((name) => window.addEventListener(name, go, { passive: true, once: true }))
  if (document.readyState === 'complete') wait()
  else window.addEventListener('load', wait, { once: true })
  return stop
}
