import { useState, type ReactNode } from 'react'
import { Link, useLocation } from '../lib/router.tsx'
import { useTheme } from '../lib/theme.ts'
import { Menu, MoonIcon, PlaneIcon, SunIcon, TagIcon, TailIcon, TowerIcon } from './Icons.tsx'
import { WorldClocks } from './WorldClocks.tsx'

const LINKS: { href: string; label: string; icon: ReactNode }[] = [
  { href: '/airlines', label: 'Airlines', icon: <TailIcon /> },
  { href: '/types', label: 'Aircraft types', icon: <PlaneIcon /> },
  { href: '/airports', label: 'Airports', icon: <TowerIcon /> },
  { href: '/search', label: 'Registrations', icon: <TagIcon /> },
]

export function TopNav() {
  const { path } = useLocation()
  const [open, setOpen] = useState(false)
  const [theme, setTheme] = useTheme()
  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link href="/" className="nav-logo" aria-label="Goose Tracker home">
          <img src="/brand/logo-light.webp" alt="Goose Tracker" width={1834} height={344} />
        </Link>
        <WorldClocks />
        {/* two walking geese facing each other, feet on the bottom edge of the bar */}
        <img className="goose-walker goose-on-nav goose-nav-right" src="/brand/goose-coral.png" alt="" width={103} height={120} />
        <img className="goose-walker goose-on-nav goose-nav-left" src="/brand/goose-coral.png" alt="" width={103} height={120} />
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
        <button
          className="nav-btn theme-toggle"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
      </div>
    </header>
  )
}
