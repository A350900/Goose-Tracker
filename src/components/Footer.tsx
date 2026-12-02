import { Link } from '../lib/router.tsx'

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <Link href="/" className="footer-goose" aria-label="Goose Tracker home">
          <img src="/brand/goose-walking.png" alt="Goose Tracker" width={1388} height={947} loading="lazy" />
        </Link>
        <nav className="footer-links">
          <Link href="/airlines">Airlines</Link>
          <Link href="/types">Aircraft types</Link>
          <Link href="/airports">Airports</Link>
          <Link href="/search">Registrations</Link>
        </nav>
        <p className="footer-note">
          Fleet counts are sample data while Goose Tracker is in development. Registrations come from the{' '}
          <a href="https://opensky-network.org" target="_blank" rel="noreferrer">OpenSky Network</a> aircraft database.
          Aircraft images © their respective manufacturers.
        </p>
        <img className="footer-icon" src="/brand/app-icon.png" alt="" width={40} height={40} loading="lazy" />
      </div>
    </footer>
  )
}
