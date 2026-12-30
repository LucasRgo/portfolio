import { build } from './build'

/** As formas são centenas de milhares de contas: aqui elas não seguram a página. */
self.onmessage = ({ data }: MessageEvent<{ count: number; order: number[] }>) => {
  const post = (self as unknown as Worker).postMessage.bind(self)
  // Acordar a placa de vídeo demora; feito aqui, a página recebe o contexto dela sem parar.
  try {
    new OffscreenCanvas(1, 1).getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    // Sem suporte no worker, a página acorda sozinha.
  }
  post({ awake: true })
  const seed = Float32Array.from({ length: data.count }, () => Math.random())
  post({ seed }, [seed.buffer])
  for (const form of data.order) {
    const { place, color } = build(form, data.count)
    post({ form, place, color }, [place.buffer, color.buffer])
  }
}
