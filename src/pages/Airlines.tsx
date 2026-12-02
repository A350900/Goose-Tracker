import { useMemo, useState } from 'react'
import type { AirlineSummary } from '../../shared/types.ts'
import { AirlineLogo } from '../components/AirlineLogo.tsx'
import { ErrorState, Loading, SampleBadge } from '../components/States.tsx'
import { fmt, useApi } from '../lib/api.ts'
import { Link, navigate, useLocation } from '../lib/router.tsx'

const SORTS = { total: 'Fleet size', name: 'Name', widebodies: 'Widebodies' } as const

export function Airlines() {
  const { query } = useLocation()
  const region = query.get('region') ?? ''
  const { data, error, loading } = useApi<AirlineSummary[]>('/api/airlines')
  const [filter, setFilter] = useState('')
  const [sort, setSort] = useState<keyof typeof SORTS>('total')

  const regions = useMemo(() => [...new Set((data ?? []).map((a) => a.region))].sort(), [data])
  const list = useMemo(() => {
    const f = filter.trim().toLowerCase()
    return (data ?? [])
      .filter((a) => !region || a.region === region)
      .filter((a) => !f || [a.name, a.icao, a.iata, a.country].some((v) => v.toLowerCase().includes(f)))
      .sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : b[sort] - a[sort]))
  }, [data, region, filter, sort])

  if (error) return <ErrorState message={error} />
  return (
    <main className="light page">
      <div className="container">
        <div className="page-head">
          <div>
            <p className="eyebrow">Airlines</p>
            <h1>{region || 'All airlines'}</h1>
          </div>
          <SampleBadge />
        </div>
        <div className="toolbar">
          <input className="input" type="search" placeholder="Filter by name, code or country" value={filter} onChange={(e) => setFilter(e.target.value)} />
          <div className="segmented">
            <button className={!region ? 'is-active' : ''} onClick={() => navigate('/airlines')}>All</button>
            {regions.map((r) => (
              <button key={r} className={region === r ? 'is-active' : ''} onClick={() => navigate(`/airlines?region=${encodeURIComponent(r)}`)}>{r}</button>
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
          <div className="airline-grid">
            {list.map((a) => (
              <Link key={a.icao} href={`/airlines/${a.icao}`} className="airline-card" style={{ ['--brand' as string]: a.color }}>
                <div className="airline-card-logo">
                  <AirlineLogo code={a.icao} name={a.name} color={a.color} variant="full" badge={a.iata} />
                </div>
                <div className="airline-card-top">
                  <span className="codes"><b>{a.iata}</b> {a.icao}</span>
                  {a.alliance && <span className="alliance">{a.alliance}</span>}
                </div>
                <strong>{a.name}</strong>
                <span className="muted airline-where"><span className="nowrap">{a.country}</span><span className="sep">|</span><span className="nowrap">Hubs: {a.hubs.slice(0, 3).join(', ')}</span></span>
                <div className="airline-card-nums">
                  <div><b>{fmt(a.total)}</b><span>aircraft</span></div>
                  <div><b>{a.types}</b><span>types</span></div>
                  <div><b>{Math.round((a.widebodies / a.total) * 100)}%</b><span>widebody</span></div>
                </div>
              </Link>
            ))}
            {!list.length && <p className="muted">No airlines match.</p>}
          </div>
        )}
      </div>
    </main>
  )
}
