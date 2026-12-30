import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './styles/index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Providers } from './Providers'
import { browserLanguages, readStoredLocale, resolveInitialLocale } from './i18n/locale'
import { AppRoutes, preload } from './routes'
import { readStoredTheme, resolveInitialTheme } from './theme/themes'

const locale = resolveInitialLocale({ stored: readStoredLocale(), languages: browserLanguages() })
const theme = resolveInitialTheme(readStoredTheme())

// Sem a peça (rede caiu no meio), a página ainda abre e tenta de novo sozinha.
await preload(window.location.pathname + window.location.hash).catch(() => {})

// Com a abertura no HTML, ela chega à tela antes de o React assumir: montar no meio atrasaria a primeira pintura.
if (window.typedSince !== undefined) {
  const giveUp = performance.now() + 200
  const painted = () => performance.getEntriesByName('first-contentful-paint').length > 0 || performance.now() > giveUp
  while (!painted()) await new Promise((next) => setTimeout(next, 10))
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Providers locale={locale} theme={theme}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </Providers>
  </StrictMode>,
)
