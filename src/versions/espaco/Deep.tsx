import { useCallback, useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useLocale } from '@/i18n/useLocale'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { clamp, lerp } from '../gl'
import { SPACE_HOME, Shell } from '../Shell'
import { Face } from './Face'
import { Sky } from './Sky'
import { END, FLIGHT, GALAXY } from './forms'
import { placesFor, type View } from './places'

/** Páginas de dentro (case, currículo, erro): a galáxia abre ao lado do título, vira estrada e volta no fim. */
export function Deep() {
  const { l } = useLocale()
  const { pathname } = useLocation()
  const reduced = usePrefersReducedMotion()
  const slug = /^\/projects\/([a-z0-9]+)/.exec(pathname)?.[1]

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const pose = useCallback(
    ({ width, height }: View) => {
      const place = placesFor(width, height)
      for (let i = 0; i < 3; i++) place[GALAXY * 3 + i] = place[END * 3 + i]!
      const y = window.scrollY
      const below = document.documentElement.scrollHeight - height - y
      const leave = clamp(y / (height * 0.7))
      const arrive = leave < 1 ? 0 : 1 - clamp(below / (height * 0.7))
      const step = (q: number) => (reduced ? Math.round(q) : q)
      const common = { place, travel: y / (height * 1.6), light: lerp(1, 0.6, Math.min(leave, 1 - arrive)) }
      if (arrive) return { ...common, from: FLIGHT, to: END, blend: step(arrive) }
      return { ...common, from: GALAXY, to: FLIGHT, blend: step(leave) }
    },
    [reduced],
  )

  return (
    <Shell id="deep" space>
      <Sky pose={pose} />
      <Link to={`${SPACE_HOME}${slug ? `#${slug}` : ''}`} className="es-pilot es-back" aria-label={l({ pt: 'Voltar à viagem', en: 'Back to the journey' })}>
        <Face />
        <span className="es-pilot-tag">{l({ pt: 'voltar', en: 'back' })}</span>
      </Link>
      <Outlet />
    </Shell>
  )
}
