import type { AirportDetail } from '../../shared/types.ts'
import { AllianceLogo } from '../components/AllianceLogo.tsx'
import { Flag } from '../components/Flag.tsx'
import { AirlineLogo } from '../components/AirlineLogo.tsx'
import { AirportLogo } from '../components/AirportLogo.tsx'
import { ErrorState, Loading, SampleBadge } from '../components/States.tsx'
import { fmt, useApi } from '../lib/api.ts'
import { countryName, timeIn, useMinuteClock, utcOffset } from '../lib/clock.ts'
import { Link } from '../lib/router.tsx'

/** Yún Traffic (live flight map), if it's running on this computer; its URL hash is zoom/lat/lon. */
const YUN_TRAFFIC = 'http://localhost:5173'

const ordinal = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`
const coord = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(3)}° ${v >= 0 ? pos : neg}`

export function Airport({ code }: { code: string }) {
  const { data: a, error, loading } = useApi<AirportDetail>(`/api/airports/${encodeURIComponent(code)}`)
  const photo = useApi<{ photo: { url: string; credit?: string; link?: string } | null }>(a ? `/api/airport-photo/${a.icao}` : null).data?.photo
  const now = useMinuteClock()
  if (error) return <ErrorState message={error === 'Not found' ? `${code.toUpperCase()} isn't a hub of any airline on Goose Tracker.` : error} />
  if (loading || !a) return <Loading />

  const main = a.hubFor.filter((h) => h.position === 1)
  return (
    <main className="light page">
      <div className={`airport-hero${photo ? ' has-image' : ''}`} style={photo ? { backgroundImage: `url(${photo.url})` } : undefined}>
        <div className="container">
          <Link href="/airports" className="crumb">← Airports</Link>
          <div className="airport-hero-logo"><AirportLogo iata={a.iata} name={a.name} /></div>
          <div className="airport-hero-row">
            <div>
              <p className="eyebrow"><Flag code={a.country} />{a.city}, {countryName(a.country)}</p>
              <h1><span className="airport-hero-code">{a.iata}</span>{a.name}</h1>
            </div>
            <div className="airport-hero-time">
              <span>Local time</span>
              <b>{timeIn(a.tz, now)}</b>
              <small>{utcOffset(a.tz, now)}</small>
            </div>
          </div>
          {photo?.credit && (
            <a className="photo-credit" href={photo.link} target="_blank" rel="noreferrer">Photo: {photo.credit} (Wikimedia Commons)</a>
          )}
        </div>
      </div>

      <div className="container">
        <dl className="spec-grid">
          <div><dt>IATA / ICAO</dt><dd className="mono">{a.iata} / {a.icao}</dd></div>
          <div><dt>City</dt><dd>{a.city}</dd></div>
          <div><dt>Country</dt><dd><Flag code={a.country} />{countryName(a.country)}</dd></div>
          <div><dt>Time zone</dt><dd>{utcOffset(a.tz, now)}</dd></div>
          <div><dt>World rank, passengers (2024)</dt><dd>{a.rank ? `#${a.rank}` : 'Not in top 100'}</dd></div>
          <div><dt>Location</dt><dd className="mono small">{coord(a.lat, 'N', 'S')}, {coord(a.lon, 'E', 'W')}</dd></div>
        </dl>

        <section className="card">
          <div className="card-head">
            <h2>Hub for {a.airlines === 1 ? '1 airline' : `${a.airlines} airlines`}</h2>
            {main.length > 0 && (
              <span className="muted">
                Main base of {main.map((h) => h.airline.name).join(', ')}: {fmt(a.mainHubAircraft)} aircraft <SampleBadge />
              </span>
            )}
          </div>
          <table className="table">
            <thead><tr><th>Airline</th><th>Role here</th><th>Alliance</th><th>Other hubs</th><th className="num">Fleet</th></tr></thead>
            <tbody>
              {a.hubFor.map(({ airline: al, position, hubs }) => (
                <tr key={al.icao}>
                  <td><Link href={`/airlines/${al.icao}`} className="with-mark"><AirlineLogo code={al.icao} name={al.name} color={al.color} variant="inline" />{al.name}</Link></td>
                  <td>{position === 1 ? <span className="badge badge-main">Main hub</span> : <span className="muted">{ordinal(position)} largest of {hubs}</span>}</td>
                  <td className="muted">{al.alliance ? <AllianceLogo name={al.alliance} className="in-table" withName /> : '–'}</td>
                  <td>
                    <div className="hub-links">
                      {al.hubs.filter((h) => h !== a.iata).slice(0, 4).map((h) => <Link key={h} href={`/airports/${h}`}>{h}</Link>)}
                      {al.hubs.length - 1 > 4 && <span className="muted">+{al.hubs.length - 5}</span>}
                      {al.hubs.length === 1 && <span className="muted">–</span>}
                    </div>
                  </td>
                  <td className="num">{fmt(al.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <a className="yun-link" href={`${YUN_TRAFFIC}/#10/${a.lat.toFixed(3)}/${a.lon.toFixed(3)}`} target="_blank" rel="noreferrer">
          See live traffic around {a.iata} in Yún Traffic →
        </a>
      </div>
    </main>
  )
}
