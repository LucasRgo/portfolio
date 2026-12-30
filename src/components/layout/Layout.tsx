import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from 'framer-motion'
import { useLocation, useOutlet } from 'react-router-dom'
import { BootScreen } from '@/fx/BootScreen'
import { FxProvider } from '@/fx/FxProvider'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useLocale } from '@/i18n/useLocale'
import { Footer } from './Footer'
import { Header } from './Header'
import { ScrollManager } from './ScrollManager'

export function Layout() {
  const { t } = useLocale()
  const { pathname } = useLocation()
  const reduced = usePrefersReducedMotion()
  // Congela o conteúdo da rota que está saindo durante a animação de saída.
  const outlet = useOutlet()
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <FxProvider>
          <ScrollManager />
          <a
            href="#main"
            className="sr-only z-50 rounded-md bg-accent px-3 py-2 font-mono text-sm text-accent-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            {t.meta.skipToContent}
          </a>
          <Header />
          <main id="main" tabIndex={-1} className="outline-none">
            <AnimatePresence mode="wait" initial={false}>
              <m.div
                key={pathname}
                initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -8, filter: 'blur(4px)', transition: { duration: 0.15 } }}
                transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
              >
                {outlet}
              </m.div>
            </AnimatePresence>
          </main>
          <Footer />
          <BootScreen disabled={reduced} />
        </FxProvider>
      </MotionConfig>
    </LazyMotion>
  )
}
