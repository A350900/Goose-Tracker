import { useMemo, useState } from 'react'
import type { Country } from '../../shared/types.ts'
import { Flag } from '../components/Flag.tsx'
import { ErrorState, Loading, SampleBadge } from '../components/States.tsx'
import { fmt, useApi } from '../lib/api.ts'
import { Link, navigate, useLocation } from '../lib/router.tsx'

const SORTS = { aircraft: 'Most aircraft', airlines: 'Most airlines', hubs: 'Most hubs', name: 'Name A–Z' } as const

export function Countries() {
  const { query } = useLocation()
  const region = query.get('region') ?? ''
  const { data, error, loading } = useApi<Country[]>('/api/countries')
  const [filter, setFilter] = useState('')
  const [sort, setSort] = useState<keyof typeof SORTS>('aircraft')

  const regions = useMemo(() => [...new Set((data ?? []).map((c) => c.region))].sort(), [data])
  const list = useMemo(() => {
    const f = filter.trim().toLowerCase()
    return (data ?? [])
      .filter((c) => !region || c.region === region)
      .filter((c) => !f || c.name.toLowerCase().includes(f) || c.code.toLowerCase() === f)
      .sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : b[sort] - a[sort]))
  }, [data, region, filter, sort])

  if (error) return <ErrorState message={error} />
  return (
    <main className="light page">
      <div className="container">
        <div className="page-head">
          <div>
            <p className="eyebrow">Countries</p>
            <h1>{region || 'All countries'}</h1>
            <p className="muted page-sub">Where the airlines on Goose Tracker are based{data ? ` (${data.length} countries)` : ''}.</p>
          </div>
          <SampleBadge />
        </div>
        <div className="toolbar">
          <input className="input" type="search" placeholder="Filter by country" value={filter} onChange={(e) => setFilter(e.target.value)} />
          <div className="segmented">
            <button className={!region ? 'is-active' : ''} onClick={() => navigate('/countries')}>All</button>
            {regions.map((r) => (
              <button key={r} className={region === r ? 'is-active' : ''} onClick={() => navigate(`/countries?region=${encodeURIComponent(r)}`)}>{r}</button>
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
            {list.map((c) => (
              <Link key={c.code} href={`/countries/${c.code}`} className="airport-card country-card">
                <div className="country-card-flag"><Flag code={c.code} /></div>
                <strong className="country-card-name">{c.name}</strong>
                <span className="muted">{c.region}</span>
                <div className="airline-card-nums">
                  <div><b>{fmt(c.aircraft)}</b><span>aircraft</span></div>
                  <div><b>{c.airlines}</b><span>{c.airlines === 1 ? 'airline' : 'airlines'}</span></div>
                  <div><b>{c.hubs}</b><span>{c.hubs === 1 ? 'hub' : 'hubs'}</span></div>
                </div>
                <div className="airport-card-airlines">
                  {c.airlineCodes.slice(0, 6).map((code) => <b key={code}>{code}</b>)}
                  {c.airlineCodes.length > 6 && <span className="muted">+{c.airlineCodes.length - 6}</span>}
                </div>
              </Link>
            ))}
            {!list.length && <p className="muted">No countries match.</p>}
          </div>
        )}
      </div>
    </main>
  )
}
