import { useLocale } from '@/i18n/useLocale'
import { Typed } from './Typed'

export function Numbers({ items }: { items: Array<{ value: { pt: string; en: string }; label: { pt: string; en: string } }> }) {
  const { l } = useLocale()
  return (
    <dl className="es-numbers">
      {items.map((n) => (
        <div key={n.label.en}>
          <dt>
            <Typed text={l(n.label)} after={150} />
          </dt>
          <dd>
            <Typed text={l(n.value)} />
          </dd>
        </div>
      ))}
    </dl>
  )
}
