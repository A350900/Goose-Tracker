import { useMemo, useState } from 'react'
import type { Airport } from '../../shared/types.ts'
import { Flag } from '../components/Flag.tsx'
import { AirportLogo } from '../components/AirportLogo.tsx'
import { ErrorState, Loading } from '../components/States.tsx'
import { useApi } from '../lib/api.ts'
import { countryName, timeIn, useMinuteClock } from '../lib/clock.ts'
import { Link, navigate, useLocation } from '../lib/router.tsx'
import { useAirlineIndex } from '../lib/airlines.ts'

const SORTS = { busiest: 'Busiest', airlines: 'Most airlines', name: 'Code A–Z' } as const

export function Airports() {
  const { query } = useLocation()
  const region = query.get('region') ?? ''
  const { data, error, loading } = useApi<Airport[]>('/api/airports')
  const airlines = useAirlineIndex()
  const now = useMinuteClock()
  const [filter, setFilter] = useState('')
  const [sort, setSort] = useState<keyof typeof SORTS>('busiest')

  const regions = useMemo(() => [...new Set((data ?? []).map((a) => a.region))].sort(), [data])
  const list = useMemo(() => {
    const f = filter.trim().toLowerCase()
    return (data ?? [])
      .filter((a) => !region || a.region === region)
      .filter((a) => !f || [a.iata, a.icao, a.name, a.city, countryName(a.country)].some((v) => v.toLowerCase().includes(f)))
      .sort((a, b) =>
        sort === 'name' ? a.iata.localeCompare(b.iata) : sort === 'busiest' ? (a.rank ?? 999) - (b.rank ?? 999) || b.airlines - a.airlines || a.iata.localeCompare(b.iata) : b.airlines - a.airlines || (a.rank ?? 999) - (b.rank ?? 999),
      )
  }, [data, region, filter, sort])

  if (error) return <ErrorState message={error} />
  return (
    <main className="light page">
      <div className="container">
        <div className="page-head">
          <div>
            <p className="eyebrow">Airports</p>
            <h1>{region ? `Hubs in ${region}` : 'Airline hubs'}</h1>
            <p className="muted page-sub">Every hub of the airlines on Goose Tracker{data ? ` (${data.length} airports)` : ''}.</p>
          </div>
        </div>
        <div className="toolbar">
          <input className="input" type="search" placeholder="Filter by code, name, city or country" value={filter} onChange={(e) => setFilter(e.target.value)} />
          <div className="segmented">
            <button className={!region ? 'is-active' : ''} onClick={() => navigate('/airports')}>All</button>
            {regions.map((r) => (
              <button key={r} className={region === r ? 'is-active' : ''} onClick={() => navigate(`/airports?region=${encodeURIComponent(r)}`)}>{r}</button>
            ))}
          </div>
          <label className="select">
            Sort
            <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)}>
              {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
        </div>
        {loading ? <Loading /> : (
          <div className="airport-grid">
            {list.map((a) => (
              <Link key={a.iata} href={`/airports/${a.iata}`} className="airport-card">
                <div className="airport-card-logo"><AirportLogo iata={a.iata} name={a.name} /></div>
                <div className="airport-card-top">
                  <span className="airport-code">{a.iata}</span>
                  {a.rank ? <span className="rank-badge">#{a.rank} busiest</span> : null}
                  <span className="airport-time" title={`Local time (${a.tz})`}>{timeIn(a.tz, now)}</span>
                </div>
                <strong className="airport-card-name" title={a.name}>{a.name}</strong>
                <span className="muted airport-card-city" title={`${a.city}, ${countryName(a.country)}`}><Flag code={a.country} />{a.city}, {countryName(a.country)}</span>
                <div className="airport-card-airlines">
                  {a.airlineCodes.map((c) => (
                    <b key={c} title={airlines[c]?.name}>{c}</b>
                  ))}
                </div>
                <span className="airport-card-count">{a.airlines === 1 ? 'Hub for 1 airline' : `Hub for ${a.airlines} airlines`}</span>
              </Link>
            ))}
            {!list.length && <p className="muted">No airports match.</p>}
          </div>
        )}
      </div>
    </main>
  )
}
