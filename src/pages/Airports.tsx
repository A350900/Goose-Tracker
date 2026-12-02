import { useMemo, useState } from 'react'
import type { Airport } from '../../shared/types.ts'
import { AirlineLogo } from '../components/AirlineLogo.tsx'
import { ErrorState, Loading } from '../components/States.tsx'
import { useApi } from '../lib/api.ts'
import { countryName, timeIn, useMinuteClock } from '../lib/clock.ts'
import { Link, navigate, useLocation } from '../lib/router.tsx'
import { useAirlineIndex } from '../lib/airlines.ts'

const SORTS = { airlines: 'Most airlines', busiest: 'Busiest', name: 'Code A–Z' } as const

export function Airports() {
  const { query } = useLocation()
  const region = query.get('region') ?? ''
  const { data, error, loading } = useApi<Airport[]>('/api/airports')
  const airlines = useAirlineIndex()
  const now = useMinuteClock()
  const [filter, setFilter] = useState('')
  const [sort, setSort] = useState<keyof typeof SORTS>('airlines')

  const regions = useMemo(() => [...new Set((data ?? []).map((a) => a.region))].sort(), [data])
  const list = useMemo(() => {
    const f = filter.trim().toLowerCase()
    return (data ?? [])
      .filter((a) => !region || a.region === region)
      .filter((a) => !f || [a.iata, a.icao, a.name, a.city, countryName(a.country)].some((v) => v.toLowerCase().includes(f)))
      .sort((a, b) =>
        sort === 'name' ? a.iata.localeCompare(b.iata) : sort === 'busiest' ? (a.rank ?? 999) - (b.rank ?? 999) || a.iata.localeCompare(b.iata) : b.airlines - a.airlines || (a.rank ?? 999) - (b.rank ?? 999),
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
                <div className="airport-card-top">
                  <span className="airport-code">{a.iata}</span>
                  <span className="airport-time" title={`Local time (${a.tz})`}>{timeIn(a.tz, now)}</span>
                </div>
                <strong>{a.name}</strong>
                <span className="muted">{a.city}, {countryName(a.country)}{a.rank ? <span className="rank-badge">#{a.rank} busiest</span> : null}</span>
                <div className="airport-card-airlines">
                  {a.airlineCodes.slice(0, 4).map((c) => {
                    const al = airlines[c]
                    return al ? <AirlineLogo key={c} code={c} name={al.name} color={al.color} variant="inline" /> : null
                  })}
                  {a.airlineCodes.length > 4 && <span className="muted">+{a.airlineCodes.length - 4}</span>}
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
