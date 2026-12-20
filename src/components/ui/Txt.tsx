import { splitPlaceholders } from '@/content/placeholder'
import { useLocale } from '@/i18n/useLocale'

/** Renderiza texto destacando marcadores [PREENCHER] como conteudo pendente visivel. */
export function Txt({ children }: { children: string }) {
  const { t } = useLocale()
  const parts = splitPlaceholders(children)
  if (parts.length === 1 && !parts[0]!.placeholder) return <>{children}</>
  return (
    <>
      {parts.map((part, i) =>
        part.placeholder ? (
          <mark key={i} className="placeholder-mark" title={t.placeholder.label}>
            {part.text}
          </mark>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </>
  )
}
