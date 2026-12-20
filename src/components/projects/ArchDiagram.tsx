import { useId } from 'react'
import type { Diagram, DiagramNode, NodeKind } from '@/content/types'
import { useLocale } from '@/i18n/useLocale'
import { anchor, type Box } from './geometry'

const NODE_STYLE: Record<NodeKind, string> = {
  actor: 'fill-elevated stroke-line',
  service: 'fill-surface stroke-muted/50',
  ai: 'fill-accent/10 stroke-accent',
  data: 'fill-surface stroke-info/70',
  queue: 'fill-surface stroke-warn/70',
  external: 'fill-bg stroke-muted/60 [stroke-dasharray:5_4]',
}

function NodeShape({ node, label, detail, scopeLabel }: { node: DiagramNode; label: string; detail?: string; scopeLabel: string }) {
  const lines = label.split('\n')
  const lineHeight = 17
  const blockHeight = lines.length * lineHeight + (detail ? 16 : 0)
  const top = node.y + node.h / 2 - blockHeight / 2 + 13
  const cx = node.x + node.w / 2

  return (
    <g>
      <rect
        x={node.x}
        y={node.y}
        width={node.w}
        height={node.h}
        rx={10}
        strokeWidth={node.mine ? 2 : 1.25}
        className={NODE_STYLE[node.kind]}
      />
      {node.kind === 'data' && (
        <path d={`M${node.x + 12} ${node.y + 6}h${node.w - 24}`} className="stroke-info/50" strokeWidth={1.25} />
      )}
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
    </g>
  )
}

export function ArchDiagram({ diagram, className = '' }: { diagram: Diagram; className?: string }) {
  const { l, t } = useLocale()
  const uid = useId().replace(/:/g, '')
  const titleId = `${uid}-title`
  const descId = `${uid}-desc`
  const markerId = `${uid}-arrow`
  const boxes = new Map<string, Box>([...diagram.nodes, ...(diagram.groups ?? [])].map((b) => [b.id, b]))

  return (
    <svg
      viewBox={`0 0 ${diagram.width} ${diagram.height}`}
      role="img"
      aria-labelledby={`${titleId} ${descId}`}
      className={`h-auto w-full font-mono ${className}`}
    >
      <title id={titleId}>{l(diagram.title)}</title>
      <desc id={descId}>{l(diagram.summary)}</desc>
      <defs>
        <marker id={markerId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 1 9 5 0 9z" className="fill-muted" />
        </marker>
      </defs>

      {(diagram.groups ?? []).map((g) => (
        <g key={g.id}>
          <rect x={g.x} y={g.y} width={g.w} height={g.h} rx={16} className="fill-bg/40 stroke-line" strokeWidth={1.25} strokeDasharray="6 5" />
          <text x={g.x + 14} y={g.y + 20} className="fill-muted text-[12px]">
            {l(g.label)}
          </text>
        </g>
      ))}

      {diagram.edges.map((edge) => {
        const a = boxes.get(edge.from)
        const b = boxes.get(edge.to)
        if (!a || !b) return null
        const [x1, y1] = anchor(a, b)
        const [x2, y2] = anchor(b, a)
        return (
          <line
            key={`${edge.from}-${edge.to}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            className="stroke-muted/70"
            strokeWidth={1.25}
            strokeDasharray={edge.dashed ? '5 4' : undefined}
            markerEnd={`url(#${markerId})`}
            markerStart={edge.both ? `url(#${markerId})` : undefined}
          />
        )
      })}

      {diagram.nodes.map((node) => (
        <NodeShape
          key={node.id}
          node={node}
          label={l(node.label)}
          detail={node.detail ? l(node.detail) : undefined}
          scopeLabel={t.project.myScope}
        />
      ))}
    </svg>
  )
}
