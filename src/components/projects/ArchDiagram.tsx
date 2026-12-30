import { m } from 'framer-motion'
import { useId, useMemo, useRef, useState } from 'react'
import type { Diagram, DiagramNode, NodeKind } from '@/content/types'
import { useInView } from '@/hooks/useInView'
import { useMedia } from '@/hooks/useMedia'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useLocale } from '@/i18n/useLocale'
import { anchor, upright, type Box } from './geometry'

const NODE_STYLE: Record<NodeKind, string> = {
  actor: 'fill-elevated stroke-line',
  service: 'fill-surface stroke-muted/50',
  ai: 'fill-accent/10 stroke-accent',
  data: 'fill-surface stroke-info/70',
  queue: 'fill-surface stroke-warn/70',
  external: 'fill-bg stroke-muted/60 [stroke-dasharray:5_4]',
}

interface NodeProps {
  node: DiagramNode
  label: string
  detail?: string
  scopeLabel: string
  index: number
  state: 'idle' | 'active' | 'dim'
  interactive: boolean
  onHover: (id: string | null) => void
}

function NodeShape({ node, label, detail, scopeLabel, index, state, interactive, onHover }: NodeProps) {
  const lines = label.split('\n')
  const lineHeight = 17
  const blockHeight = lines.length * lineHeight + (detail ? 16 : 0)
  // A etiqueta ocupa o alto da caixa: o texto desce para não encostar nela.
  const top = node.y + node.h / 2 - blockHeight / 2 + (node.mine ? 17 : 13)
  const cx = node.x + node.w / 2

  return (
    <m.g
      variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { delay: 0.1 + index * 0.07, duration: 0.45 } } }}
      onPointerEnter={interactive ? () => onHover(node.id) : undefined}
      onPointerLeave={interactive ? () => onHover(null) : undefined}
      className={`transition-opacity duration-200 ${state === 'dim' ? 'opacity-35' : 'opacity-100'} ${interactive ? 'cursor-pointer' : ''}`}
    >
      <rect
        x={node.x}
        y={node.y}
        width={node.w}
        height={node.h}
        rx={10}
        strokeWidth={node.mine || state === 'active' ? 2 : 1.25}
        className={`${NODE_STYLE[node.kind]} transition-[stroke] ${state === 'active' ? '!stroke-accent' : ''}`}
      />
      {node.mine && (
        <rect
          x={node.x - 4}
          y={node.y - 4}
          width={node.w + 8}
          height={node.h + 8}
          rx={13}
          className="diagram-pulse fill-none stroke-accent/40"
          strokeWidth={1}
        />
      )}
      {node.kind === 'data' && <path d={`M${node.x + 12} ${node.y + 6}h${node.w - 24}`} className="stroke-info/50" strokeWidth={1.25} />}
      <text textAnchor="middle" className="fill-fg text-[14px] font-medium">
        {lines.map((line, i) => (
          <tspan key={i} x={cx} y={top + i * lineHeight}>
            {line}
          </tspan>
        ))}
      </text>
      {detail && (
        <text x={cx} y={top + lines.length * lineHeight + 2} textAnchor="middle" className="fill-muted text-[11.5px]">
          {detail}
        </text>
      )}
      {node.mine && (
        <g>
          <rect x={cx - 44} y={node.y - 12} width={88} height={22} rx={11} className="fill-accent" />
          <text x={cx} y={node.y + 3.5} textAnchor="middle" className="fill-accent-fg text-[11.5px] font-semibold">
            {scopeLabel}
          </text>
        </g>
      )}
    </m.g>
  )
}

interface Props {
  diagram: Diagram
  className?: string
  /** Realce ao passar o mouse nos blocos (no card da home o diagrama é só decorativo). */
  interactive?: boolean
}

export function ArchDiagram({ diagram: wide, className = '', interactive = false }: Props) {
  const { l, t } = useLocale()
  const narrow = useMedia('(max-width: 640px)') && interactive
  const diagram = useMemo(() => (narrow ? upright(wide) : wide), [narrow, wide])
  const reduced = usePrefersReducedMotion()
  const [hovered, setHovered] = useState<string | null>(null)
  const frame = useRef<SVGSVGElement>(null)
  const near = useInView(frame)
  const uid = useId().replace(/:/g, '')
  const titleId = `${uid}-title`
  const descId = `${uid}-desc`
  const markerId = `${uid}-arrow`
  const markerActiveId = `${uid}-arrow-on`
  const boxes = new Map<string, Box>([...diagram.nodes, ...(diagram.groups ?? [])].map((b) => [b.id, b]))

  const connected = new Set<string>()
  if (hovered) {
    connected.add(hovered)
    for (const e of diagram.edges) {
      if (e.from === hovered) connected.add(e.to)
      if (e.to === hovered) connected.add(e.from)
    }
  }
  const nodeState = (id: string) => (!hovered ? 'idle' : connected.has(id) ? (id === hovered ? 'active' : 'idle') : 'dim')

  return (
    <m.svg
      ref={frame}
      data-still={near ? undefined : ''}
      key={narrow ? 'de pé' : 'deitado'}
      viewBox={`0 0 ${diagram.width} ${diagram.height}`}
      role="img"
      aria-labelledby={`${titleId} ${descId}`}
      className={`h-auto w-full font-mono ${className}`}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
    >
      <title id={titleId}>{l(diagram.title)}</title>
      <desc id={descId}>{l(diagram.summary)}</desc>
      <defs>
        <marker id={markerId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 1 9 5 0 9z" className="fill-muted" />
        </marker>
        <marker id={markerActiveId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 1 9 5 0 9z" className="fill-accent" />
        </marker>
      </defs>

      {(diagram.groups ?? []).map((g) => (
        <m.g key={g.id} variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.6 } } }}>
          <rect x={g.x} y={g.y} width={g.w} height={g.h} rx={16} className="fill-bg/40 stroke-line" strokeWidth={1.25} strokeDasharray="6 5" />
          <text x={g.x + 14} y={narrow && diagram.tall ? g.y + g.h - 12 : g.y + 20} className="fill-muted text-[12px]">
            {l(g.label)}
          </text>
        </m.g>
      ))}

      {diagram.edges.map((edge, i) => {
        const a = boxes.get(edge.from)
        const b = boxes.get(edge.to)
        if (!a || !b) return null
        const [x1, y1] = anchor(a, b)
        const [x2, y2] = anchor(b, a)
        const lit = hovered !== null && (edge.from === hovered || edge.to === hovered)
        const faded = hovered !== null && !lit
        const path = `M${x1} ${y1} L${x2} ${y2}`
        return (
          <m.g
            key={`${edge.from}-${edge.to}`}
            variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { delay: 0.4 + i * 0.05, duration: 0.4 } } }}
            className={`transition-opacity duration-200 ${faded ? 'opacity-25' : ''}`}
          >
            <path
              d={path}
              className={`${lit ? 'stroke-accent' : 'stroke-muted/70'} ${edge.dashed ? '' : 'edge-flow'}`}
              fill="none"
              strokeWidth={lit ? 1.75 : 1.25}
              strokeDasharray={edge.dashed ? '5 4' : undefined}
              markerEnd={`url(#${lit ? markerActiveId : markerId})`}
              markerStart={edge.both ? `url(#${lit ? markerActiveId : markerId})` : undefined}
            />
            {!reduced && !edge.dashed && (
              <circle r={lit ? 3.5 : 2.6} className="fill-accent">
                <animateMotion dur={`${1.8 + (i % 4) * 0.35}s`} begin={`${(i * 0.37) % 1.5}s`} repeatCount="indefinite" path={path} />
              </circle>
            )}
            {!reduced && edge.both && (
              <circle r={2.4} className="fill-info">
                <animateMotion dur="2.4s" begin="0.8s" repeatCount="indefinite" path={`M${x2} ${y2} L${x1} ${y1}`} />
              </circle>
            )}
          </m.g>
        )
      })}

      {diagram.nodes.map((node, i) => (
        <NodeShape
          key={node.id}
          node={node}
          index={i}
          label={l(node.label)}
          detail={node.detail ? l(node.detail) : undefined}
          scopeLabel={t.project.myScope}
          state={nodeState(node.id)}
          interactive={interactive}
          onHover={setHovered}
        />
      ))}
    </m.svg>
  )
}
