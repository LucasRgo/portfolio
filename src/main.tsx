import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import './styles/index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Providers } from './Providers'
import { browserLanguages, readStoredLocale, resolveInitialLocale } from './i18n/locale'
import { AppRoutes } from './routes'
import { readStoredTheme, resolveInitialTheme } from './theme/themes'

const locale = resolveInitialLocale({ stored: readStoredLocale(), languages: browserLanguages() })
const theme = resolveInitialTheme(readStoredTheme())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Providers locale={locale} theme={theme}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </Providers>
  </StrictMode>,
)
