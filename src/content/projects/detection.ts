import type { Project } from '../types'

export const detection: Project = {
  slug: 'detection',
  name: { pt: 'Detecção de objetos em tempo real', en: 'Real time object detection' },
  short: { pt: 'Detecção', en: 'Detection' },
  org: { pt: 'Projeto pessoal', en: 'Personal project' },
  category: { pt: 'Visão computacional em vídeo', en: 'Computer vision on video' },
  summary: {
    pt: 'Detecção de objetos em vídeo em tempo real: modelo ONNX servido por Flask e interface em React com Fabric.js para ajustar confiança e IoU ao vivo.',
    en: 'Real time object detection on video: an ONNX model served by Flask and a React interface with Fabric.js to tune confidence and IoU live.',
  },
  role: { pt: 'Backend de inferência e interface.', en: 'Inference backend and interface.' },
  highlights: [
    { pt: 'confiança e IoU ajustáveis ao vivo', en: 'live confidence and IoU tuning' },
    { pt: 'inferência com ONNX', en: 'ONNX inference' },
  ],
  stack: ['Python', 'Flask', 'ONNX', 'React', 'Fabric.js'],
  illustration: 'detection',
  media: {
    kind: 'youtube',
    id: '4jSHvC8fDk0',
    start: 6,
    poster: '/img/projects/detection.webp',
    alt: { pt: 'Vídeo com caixas de detecção sobre objetos', en: 'Video with detection boxes over objects' },
  },
}
