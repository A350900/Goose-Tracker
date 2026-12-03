import type { CountryDetail } from '../../shared/types.ts'
import { AirlineLogo } from '../components/AirlineLogo.tsx'
import { AllianceLogo } from '../components/AllianceLogo.tsx'
import { AirportLogo } from '../components/AirportLogo.tsx'
import { Flag } from '../components/Flag.tsx'
import { ErrorState, Loading, SampleBadge } from '../components/States.tsx'
import { fmt, useApi } from '../lib/api.ts'
import { timeIn, useMinuteClock } from '../lib/clock.ts'
import { Link } from '../lib/router.tsx'

export function Country({ code }: { code: string }) {
  const { data: c, error, loading } = useApi<CountryDetail>(`/api/countries/${encodeURIComponent(code)}`)
  const now = useMinuteClock()
  if (error) return <ErrorState message={error === 'Not found' ? `No airlines on Goose Tracker are based in "${code.toUpperCase()}".` : error} />
  if (loading || !c) return <Loading />
  const max = c.airlineList[0]?.total ?? 1
  const typeMax = c.topTypes[0]?.count ?? 1
  return (
    <main className="light page">
      {/* same header layout as the airline, airport and aircraft type pages */}
      <div className="airline-hero" style={{ ['--brand' as string]: 'var(--coral)' }}>
        <div className="container airline-hero-inner">
          <Link href="/countries" className="crumb">← Countries</Link>
          <div className="airline-hero-logos">
            <Flag code={c.code} className="country-hero-flag" />
          </div>
          <div className="airline-hero-row">
            <div>
              <span className="codes"><b>{c.code}</b> {c.region}</span>
              <h1>{c.name}</h1>
            </div>
            <dl className="mini-stats">
              <div><dt>Aircraft</dt><dd>{fmt(c.aircraft)}</dd></div>
              <div><dt>Airlines</dt><dd>{c.airlines}</dd></div>
              <div><dt>Hubs</dt><dd>{c.hubs}</dd></div>
            </dl>
          </div>
        </div>
      </div>

      <div className="container">
        <section className="card">
          <div className="card-head"><h2>Airlines</h2><SampleBadge /></div>
          <table className="table">
            <thead><tr><th>Airline</th><th>Alliance</th><th>Hubs</th><th className="num">Aircraft</th><th className="bar-col" /></tr></thead>
            <tbody>
              {c.airlineList.map((a) => (
                <tr key={a.icao}>
                  <td><Link href={`/airlines/${a.icao}`} className="with-mark"><AirlineLogo code={a.icao} name={a.name} color={a.color} variant="inline" />{a.name}</Link></td>
                  <td className="muted">{a.alliance ? <AllianceLogo name={a.alliance} className="in-table" withName /> : '–'}</td>
                  <td>
                    <div className="hub-links">
                      {a.hubs.slice(0, 4).map((h) => <Link key={h} href={`/airports/${h}`}>{h}</Link>)}
                      {a.hubs.length > 4 && <span className="muted">+{a.hubs.length - 4}</span>}
                    </div>
                  </td>
                  <td className="num">{fmt(a.total)}</td>
                  <td className="bar-col"><span className="bar"><span style={{ width: `${(a.total / max) * 100}%` }} /></span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {c.hubList.length > 0 && (
          <section className="card">
            <div className="card-head"><h2>Hub airports</h2><span className="muted">{c.hubList.length} {c.hubList.length === 1 ? 'airport' : 'airports'}</span></div>
            <table className="table">
              <thead><tr><th>Airport</th><th>City</th><th>Hub for</th><th className="num">World rank</th><th className="num">Local time</th></tr></thead>
              <tbody>
                {c.hubList.map((h) => (
                  <tr key={h.iata}>
                    <td>
                      <Link href={`/airports/${h.iata}`} className="with-mark">
                        <span className="ranking-airport-logo"><AirportLogo iata={h.iata} name={h.name} /></span>
                        <span className="ranking-airport-code">{h.iata}</span>{h.name}
                      </Link>
                    </td>
                    <td className="muted">{h.city}</td>
                    <td><div className="hub-links">{h.airlineCodes.map((x) => <Link key={x} href={`/airlines/${x}`}>{x}</Link>)}</div></td>
                    <td className="num">{h.rank ? `#${h.rank}` : '–'}</td>
                    <td className="num mono">{timeIn(h.tz, now)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        <section className="card">
          <div className="card-head"><h2>Aircraft types flown</h2><span className="muted">{c.topTypes.length} types</span></div>
          <table className="table">
            <thead><tr><th>Type</th><th>ICAO</th><th className="num">Aircraft</th><th className="bar-col" /></tr></thead>
            <tbody>
              {c.topTypes.map(({ type, count }) => (
                <tr key={type.id}>
                  <td><Link href={`/types/${type.id}`}>{type.name}</Link></td>
                  <td className="mono">{type.icao}</td>
                  <td className="num">{fmt(count)}</td>
                  <td className="bar-col"><span className="bar"><span style={{ width: `${(count / typeMax) * 100}%` }} /></span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </main>
  )
}
