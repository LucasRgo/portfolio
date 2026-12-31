import { useEffect } from 'react'
import { useLocale } from '@/i18n/useLocale'
import { titles, type PageId } from './titles'

/** Mantém o título da aba igual ao do HTML da página, no idioma de quem lê. */
export function usePageTitle(page: PageId) {
  const { l } = useLocale()
  const title = l(titles[page])
  useEffect(() => {
    document.title = title
  }, [title])
}
