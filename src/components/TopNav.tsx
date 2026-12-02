import { useState } from 'react'
import { Link, useLocation } from '../lib/router.tsx'
import { Menu } from './Icons.tsx'

const LINKS = [
  { href: '/airlines', label: 'Airlines' },
  { href: '/types', label: 'Aircraft types' },
  { href: '/search', label: 'Registrations' },
]

/** `overlay`: transparent, on top of the homepage slideshow. */
export function TopNav({ overlay = false }: { overlay?: boolean }) {
  const { path } = useLocation()
  const [open, setOpen] = useState(false)
  return (
    <header className={`nav${overlay ? ' nav-overlay' : ''}`}>
      <div className="container nav-inner">
        <Link href="/" className="nav-logo" aria-label="Goose Tracker home">
          <img src="/brand/logo-light.webp" alt="Goose Tracker" width={1834} height={344} />
        </Link>
        <button className="icon-btn nav-toggle" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <Menu />
        </button>
        <nav className={open ? 'is-open' : ''} onClick={() => setOpen(false)}>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={path.startsWith(l.href) ? 'is-current' : ''}>
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
