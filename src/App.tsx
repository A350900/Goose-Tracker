import { useEffect, type ReactNode } from 'react'
import { Footer } from './components/Footer.tsx'
import { TopNav } from './components/TopNav.tsx'
import { useLocation } from './lib/router.tsx'
import { Aircraft } from './pages/Aircraft.tsx'
import { Airport } from './pages/Airport.tsx'
import { Airports } from './pages/Airports.tsx'
import { Countries } from './pages/Countries.tsx'
import { Country } from './pages/Country.tsx'
import { Airline } from './pages/Airline.tsx'
import { Airlines } from './pages/Airlines.tsx'
import { Home } from './pages/Home.tsx'
import { Search } from './pages/Search.tsx'
import { Type } from './pages/Type.tsx'
import { Types } from './pages/Types.tsx'
import { ErrorState } from './components/States.tsx'

function route(path: string): { page: ReactNode; title: string } {
  let m: RegExpMatchArray | null
  if (path === '/') return { page: <Home />, title: '' }
  if (path === '/airlines') return { page: <Airlines />, title: 'Airlines' }
  if ((m = path.match(/^\/airlines\/([^/]+)$/))) return { page: <Airline key={m[1]} code={decodeURIComponent(m[1])} />, title: decodeURIComponent(m[1]).toUpperCase() }
  if (path === '/airports') return { page: <Airports />, title: 'Airports' }
  if ((m = path.match(/^\/airports\/([^/]+)$/))) return { page: <Airport key={m[1]} code={decodeURIComponent(m[1])} />, title: decodeURIComponent(m[1]).toUpperCase() }
  if (path === '/countries') return { page: <Countries />, title: 'Countries' }
  if ((m = path.match(/^\/countries\/([^/]+)$/))) return { page: <Country key={m[1]} code={decodeURIComponent(m[1])} />, title: decodeURIComponent(m[1]).toUpperCase() }
  if (path === '/types') return { page: <Types />, title: 'Aircraft types' }
  if ((m = path.match(/^\/types\/([^/]+)$/))) return { page: <Type key={m[1]} id={decodeURIComponent(m[1])} />, title: decodeURIComponent(m[1]).toUpperCase() }
  if (path === '/search') return { page: <Search />, title: 'Search' }
  if ((m = path.match(/^\/aircraft\/([^/]+)$/))) return { page: <Aircraft key={m[1]} reg={decodeURIComponent(m[1])} />, title: decodeURIComponent(m[1]) }
  return { page: <ErrorState message="This page does not exist." />, title: 'Not found' }
}

export default function App() {
  const { path } = useLocation()
  const { page, title } = route(path)
  useEffect(() => {
    document.title = title ? `${title} · Goose Tracker` : 'Goose Tracker'
  }, [title])
  return (
    <div className="app">
      {path !== '/' && <TopNav />}
      {page}
      <Footer />
    </div>
  )
}
