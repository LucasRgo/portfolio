import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { CLASSIC_HOME } from '@/components/layout/home'
import { SLUGS } from '@/content/slugs'
import { onDemand } from '@/onDemand'
import { Flight, Terminal } from '@/versions/viagem/later'

const dark = <div className="min-h-svh bg-black" />

// Cada página vem à parte: quem abre uma não paga pelas outras.
const Viagem = onDemand(() => import('@/versions/viagem/Viagem').then((m) => m.default), dark)
const Deep = onDemand(() => import('@/versions/espaco/Deep').then((m) => m.Deep), dark)
const Projects = onDemand(() => import('@/pages/Projects').then((m) => m.Projects))
const About = onDemand(() => import('@/pages/About').then((m) => m.About))
const Resume = onDemand(() => import('@/pages/Resume').then((m) => m.Resume))
const NotFound = onDemand(() => import('@/pages/NotFound').then((m) => m.NotFound))
// Outras direções visuais, fora dos links do site.
const Layout = onDemand(() => import('@/components/layout/Layout').then((m) => m.Layout), dark)
const Home = onDemand(() => import('@/pages/Home').then((m) => m.Home))
const Nave = onDemand(() => import('@/versions/nave/Nave').then((m) => m.default), dark)
const Aurora = onDemand(() => import('@/versions/aurora/Aurora').then((m) => m.default), dark)
const Hq = onDemand(() => import('@/versions/hq/Hq').then((m) => m.default), dark)

/** As peças de um endereço. Buscadas antes da primeira pintura, ela já sai completa. */
function pieces(path: string) {
  if (path === '/') return [Viagem]
  // Com destino marcado, a página chega inteira: nada entra depois e empurra o resto.
  if (path.startsWith('/#')) return [Viagem, Flight, Terminal]
  if (path === CLASSIC_HOME) return [Layout, Home]
  if (path.startsWith('/v/')) return []
  return [Deep, path.startsWith('/projects') ? Projects : path.startsWith('/resume') ? Resume : /^\/about\/?$/.test(path) ? About : NotFound]
}
// eslint-disable-next-line react-refresh/only-export-components
export const preload = (path: string) => Promise.all(pieces(path).map((piece) => piece.preload()))

/** Endereço que a Viagem tinha antes de virar a principal. */
function ToHome() {
  return <Navigate to={{ pathname: '/', hash: useLocation().hash }} replace />
}

/** Um projeto só, na página dele. */
function OneProject() {
  const { slug } = useParams()
  const only = SLUGS.find((s) => s === slug)
  return only ? <Projects key={only} only={only} /> : <NotFound />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route index element={<Viagem />} />
      <Route path="v/viagem" element={<ToHome />} />
      <Route path="v/nave" element={<Nave />} />
      <Route path="v/aurora" element={<Aurora />} />
      <Route path="v/hq" element={<Hq />} />
      <Route element={<Layout />}>
        <Route path={CLASSIC_HOME} element={<Home />} />
      </Route>
      <Route element={<Deep />}>
        <Route path="projects" element={<Projects />} />
        <Route path="projects/:slug" element={<OneProject />} />
        <Route path="about" element={<About />} />
        <Route path="resume" element={<Resume />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
