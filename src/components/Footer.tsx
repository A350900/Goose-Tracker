import { Link } from '../lib/router.tsx'

/** One compact row: app icon, links and small print on the left; the walking-goose logo on the right. */
export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <img className="footer-icon" src="/brand/app-icon.png" alt="" width={36} height={36} loading="lazy" />
        <div className="footer-text">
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
        </div>
        <Link href="/" className="footer-goose" aria-label="Goose Tracker home">
          <img src="/brand/goose-walking.png" alt="Goose Tracker" width={1388} height={947} loading="lazy" />
        </Link>
      </div>
    </footer>
  )
}
