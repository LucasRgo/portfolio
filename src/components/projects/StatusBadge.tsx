import type { Project } from '@/content/types'
import { useLocale } from '@/i18n/useLocale'

const DOT = { live: 'bg-accent', building: 'bg-warn', plan: 'bg-info' } as const

export function StatusBadge({ status }: { status: NonNullable<Project['status']> }) {
  const { l } = useLocale()
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-bg/60 px-2.5 py-0.5 font-mono text-xs text-fg">
      <span aria-hidden="true" className={`size-1.5 rounded-full ${DOT[status.tone]}`} />
      {l(status.label)}
    </span>
  )
}
