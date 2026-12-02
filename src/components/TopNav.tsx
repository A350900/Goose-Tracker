import { useState, type ReactNode } from 'react'
import { Link, useLocation } from '../lib/router.tsx'
import { LayersIcon, Menu, PlaneIcon, TagIcon } from './Icons.tsx'
import { WorldClocks } from './WorldClocks.tsx'

const LINKS: { href: string; label: string; icon: ReactNode }[] = [
  { href: '/airlines', label: 'Airlines', icon: <PlaneIcon /> },
  { href: '/types', label: 'Aircraft types', icon: <LayersIcon /> },
  { href: '/search', label: 'Registrations', icon: <TagIcon /> },
]

export function TopNav() {
  const { path } = useLocation()
  const [open, setOpen] = useState(false)
  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link href="/" className="nav-logo" aria-label="Goose Tracker home">
          <img src="/brand/logo-light.webp" alt="Goose Tracker" width={1834} height={344} />
        </Link>
        <WorldClocks />
        <button className="icon-btn nav-toggle" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <Menu />
        </button>
        <nav className={open ? 'is-open' : ''} onClick={() => setOpen(false)}>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`nav-btn${path.startsWith(l.href) ? ' is-current' : ''}`}>
              {l.icon}
              <span>{l.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
