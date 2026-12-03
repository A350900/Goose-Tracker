import { Link } from '../lib/router.tsx'

/** App icon, links and the walking-goose logo on one line; the small print underneath. */
export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-inner">
          <img className="footer-icon" src="/brand/app-icon.png" alt="" width={36} height={36} loading="lazy" />
          <nav className="footer-links">
            <Link href="/airlines">Airlines</Link>
            <Link href="/types">Aircraft types</Link>
            <Link href="/airports">Airports</Link>
            <Link href="/countries">Countries</Link>
            <Link href="/search">Registrations</Link>
          </nav>
          <Link href="/" className="footer-goose" aria-label="Goose Tracker home">
            <img className="only-dark" src="/brand/goose-walking-light.png" alt="Goose Tracker" width={1388} height={947} loading="lazy" />
            <img className="only-light" src="/brand/goose-walking.png" alt="Goose Tracker" width={1388} height={947} loading="lazy" />
          </Link>
        </div>
        <p className="footer-note">
          Fleet counts are sample data while Goose Tracker is in development. Registrations come from the{' '}
          <a href="https://opensky-network.org" target="_blank" rel="noreferrer">OpenSky Network</a> aircraft database.
          Aircraft images © their respective manufacturers.
        </p>
      </div>
    </footer>
  )
}
