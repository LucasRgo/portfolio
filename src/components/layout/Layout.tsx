import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion'
import { Outlet } from 'react-router-dom'
import { useLocale } from '@/i18n/useLocale'
import { Header } from './Header'
import { ScrollManager } from './ScrollManager'

export function Layout() {
  const { t } = useLocale()
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <ScrollManager />
        <a
          href="#main"
          className="sr-only z-50 rounded-md bg-accent px-3 py-2 font-mono text-sm text-accent-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {t.meta.skipToContent}
        </a>
        <Header />
        <main id="main" tabIndex={-1} className="outline-none">
          <Outlet />
        </main>
      </MotionConfig>
    </LazyMotion>
  )
}
