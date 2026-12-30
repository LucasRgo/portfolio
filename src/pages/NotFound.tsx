import { useContext, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { HomeContext } from '@/components/layout/home'
import { format } from '@/i18n/ui'
import { useLocale } from '@/i18n/useLocale'
import { Typed } from '@/versions/espaco/Typed'

export function NotFound() {
  const { t } = useLocale()
  const { pathname } = useLocation()
  const home = useContext(HomeContext)
  useEffect(() => {
    const previous = document.title
    document.title = '404 · Lucas R. Goveia'
    return () => {
      document.title = previous
    }
  }, [])
  return (
    <section className="ca-open">
      <p className="text-muted">
        <span className="text-accent">$</span> <Typed text={`cd ${pathname}`} />
      </p>
      <h1>
        <Typed text={format(t.terminal.noSuchDir, { dir: pathname })} after={200} />
      </h1>
      <Link to={home} className="mt-6 self-start text-accent underline underline-offset-4">
        cd ~
      </Link>
    </section>
  )
}
