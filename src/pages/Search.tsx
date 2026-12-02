import type { SearchResult } from '../../shared/types.ts'
import { Flag } from '../components/Flag.tsx'
import { AirlineLogo } from '../components/AirlineLogo.tsx'
import { SearchBox } from '../components/SearchBox.tsx'
import { ErrorState, Loading } from '../components/States.tsx'
import { fmt, useApi } from '../lib/api.ts'
import { Link, useLocation } from '../lib/router.tsx'

export function Search() {
  const { query } = useLocation()
  const q = query.get('q') ?? ''
  const { data, error, loading } = useApi<SearchResult>(q ? `/api/search?q=${encodeURIComponent(q)}` : null)
  const empty = data && !data.airlines.length && !data.types.length && !data.airports.length && !data.aircraft.length
  return (
    <main className="light page">
      <div className="container">
        <div className="page-head">
          <div>
            <p className="eyebrow">Search</p>
            <h1>{q ? <>Results for “{q}”</> : 'Find an airline, type or registration'}</h1>
          </div>
        </div>
        <div className="search-page-box"><SearchBox key={q} initial={q} size="small" /></div>
        {error && <ErrorState message={error} />}
        {loading && <Loading />}
        {empty && <p className="muted">Nothing found. Registrations only show up after running <code>goose data</code>.</p>}
        {data && (
          <div className="results">
            {data.airlines.length > 0 && (
              <section className="card">
                <h2>Airlines</h2>
                <ul className="result-list">
                  {data.airlines.map((a) => (
                    <li key={a.icao}><Link href={`/airlines/${a.icao}`}><AirlineLogo code={a.icao} name={a.name} color={a.color} variant="inline" />{a.name}</Link><span className="muted"><Flag code={a.countryCode} />{a.iata} / {a.icao} · {fmt(a.total)} aircraft</span></li>
                  ))}
                </ul>
              </section>
            )}
            {data.types.length > 0 && (
              <section className="card">
                <h2>Aircraft types</h2>
                <ul className="result-list">
                  {data.types.map((t) => (
                    <li key={t.id}><Link href={`/types/${t.id}`}>{t.name}</Link><span className="muted">{t.icao} · {fmt(t.total)} aircraft</span></li>
                  ))}
                </ul>
              </section>
            )}
            {data.airports.length > 0 && (
              <section className="card">
                <h2>Airports</h2>
                <ul className="result-list">
                  {data.airports.map((x) => (
                    <li key={x.iata}><Link href={`/airports/${x.iata}`}><span className="mono result-code">{x.iata}</span>{x.name}</Link><span className="muted"><Flag code={x.country} />{x.city} · hub for {x.airlines} airline{x.airlines > 1 ? 's' : ''}</span></li>
                  ))}
                </ul>
              </section>
            )}
            {data.aircraft.length > 0 && (
              <section className="card">
                <h2>Registrations</h2>
                <ul className="result-list">
                  {data.aircraft.map((x) => (
                    <li key={x.reg}><Link href={`/aircraft/${encodeURIComponent(x.reg)}`} className="mono">{x.reg}</Link><span className="muted">{x.model || x.typecode} · {x.operator}</span></li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </div>
    </main>
  )
}
