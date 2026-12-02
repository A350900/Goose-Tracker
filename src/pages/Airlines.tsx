import { useMemo, useState } from 'react'
import type { AirlineSummary, Airport } from '../../shared/types.ts'
import { AllianceLogo } from '../components/AllianceLogo.tsx'
import { Flag } from '../components/Flag.tsx'
import { AirlineLogo } from '../components/AirlineLogo.tsx'
import { FilterBox, type Suggestion } from '../components/FilterBox.tsx'
import { ErrorState, Loading, SampleBadge } from '../components/States.tsx'
import { fmt, useApi } from '../lib/api.ts'
import { Link, navigate, useLocation } from '../lib/router.tsx'

const SORTS = { total: 'Fleet size', name: 'Name', widebodies: 'Widebodies' } as const
/** Filters kept in the address (so a filtered page can be bookmarked or shared). */
const KEYS = ['region', 'country', 'alliance', 'hub'] as const
type Key = (typeof KEYS)[number]
const LABELS: Record<Key, string> = { region: 'Region', country: 'Country', alliance: 'Alliance', hub: 'Hub' }

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`

export function Airlines() {
  const { query } = useLocation()
  const active = Object.fromEntries(KEYS.map((k) => [k, query.get(k) ?? ''])) as Record<Key, string>
  const { data, error, loading } = useApi<AirlineSummary[]>('/api/airlines')
  const airports = useApi<Airport[]>('/api/airports').data
  const [text, setText] = useState('')
  const [sort, setSort] = useState<keyof typeof SORTS>('total')

  /** Change some filters (empty string removes one) and keep the rest. */
  const setFilters = (patch: Partial<Record<Key, string>>) => {
    const next = { ...active, ...patch }
    const qs = new URLSearchParams(Object.entries(next).filter(([, v]) => v)).toString()
    navigate(`/airlines${qs ? `?${qs}` : ''}`)
  }

  const regions = useMemo(() => [...new Set((data ?? []).map((a) => a.region))].sort(), [data])
  const t = text.trim().toLowerCase()
  const list = useMemo(
    () =>
      (data ?? [])
        .filter((a) => !active.region || a.region === active.region)
        .filter((a) => !active.country || a.country === active.country)
        .filter((a) => !active.alliance || (active.alliance === 'None' ? !a.alliance : a.alliance === active.alliance))
        .filter((a) => !active.hub || a.hubs.includes(active.hub))
        .filter((a) => !t || [a.name, a.icao, a.iata, a.country, a.alliance ?? '', ...a.hubs].some((v) => v.toLowerCase().includes(t)))
        .sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : b[sort] - a[sort])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, active.region, active.country, active.alliance, active.hub, t, sort],
  )

  // Suggestions for what's typed: airlines (open their page), then filters to add.
  const suggestions = useMemo((): Suggestion[] => {
    if (!t || !data) return []
    const has = (...vs: (string | null | undefined)[]) => vs.some((v) => v?.toLowerCase().includes(t))
    const count = (f: (a: AirlineSummary) => boolean) => data.filter(f).length
    const airportName = Object.fromEntries((airports ?? []).map((a) => [a.iata, `${a.city} · ${a.name}`]))
    const out: Suggestion[] = []
    for (const a of data.filter((a) => has(a.name, a.icao, a.iata)).slice(0, 5)) {
      out.push({ key: `a-${a.icao}`, group: 'Airlines', label: <><AirlineLogo code={a.icao} name={a.name} color={a.color} variant="inline" />{a.name}</>, hint: `${a.iata} / ${a.icao}`, onPick: () => navigate(`/airlines/${a.icao}`) })
    }
    const codeOf = Object.fromEntries(data.map((a) => [a.country, a.countryCode]))
    for (const c of [...new Set(data.map((a) => a.country))].filter((c) => has(c)).sort().slice(0, 4)) {
      out.push({ key: `c-${c}`, group: 'Countries', label: <><Flag code={codeOf[c]} />{c}</>, hint: plural(count((a) => a.country === c), 'airline'), onPick: () => { setText(''); setFilters({ country: c }) } })
    }
    for (const al of [...new Set(data.map((a) => a.alliance).filter(Boolean) as string[])].filter((al) => has(al)).sort()) {
      out.push({ key: `l-${al}`, group: 'Alliances', label: <><AllianceLogo name={al} className="in-suggest" quiet />{al}</>, hint: plural(count((a) => a.alliance === al), 'airline'), onPick: () => { setText(''); setFilters({ alliance: al }) } })
    }
    for (const r of regions.filter((r) => has(r))) {
      out.push({ key: `r-${r}`, group: 'Regions', label: r, hint: plural(count((a) => a.region === r), 'airline'), onPick: () => { setText(''); setFilters({ region: r }) } })
    }
    for (const h of [...new Set(data.flatMap((a) => a.hubs))].filter((h) => has(h, airportName[h])).sort().slice(0, 5)) {
      out.push({ key: `h-${h}`, group: 'Hubs', label: <><b className="mono">{h}</b> {airportName[h] ?? ''}</>, hint: plural(count((a) => a.hubs.includes(h)), 'airline'), onPick: () => { setText(''); setFilters({ hub: h }) } })
    }
    return out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t, data, airports, regions, query])

  const chips = KEYS.filter((k) => active[k])
  const anyFilter = chips.length > 0 || t.length > 0
  const title = active.country || active.alliance || (active.hub && `Airlines with a hub at ${active.hub}`) || active.region || 'All airlines'

  if (error) return <ErrorState message={error} />
  return (
    <main className="light page">
      <div className="container">
        <div className="page-head">
          <div>
            <p className="eyebrow">Airlines</p>
            <h1>{title}</h1>
          </div>
          <SampleBadge />
        </div>
        <div className="toolbar">
          <FilterBox
            value={text}
            onChange={setText}
            suggestions={suggestions}
            placeholder="Airline, country, alliance or hub"
            onEnter={() => list.length === 1 && navigate(`/airlines/${list[0].icao}`)}
          />
          <div className="segmented">
            <button className={!active.region ? 'is-active' : ''} onClick={() => setFilters({ region: '' })}>All</button>
            {regions.map((r) => (
              <button key={r} className={active.region === r ? 'is-active' : ''} onClick={() => setFilters({ region: r })}>{r}</button>
            ))}
          </div>
          <label className="select">
            Sort
            <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)}>
              {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
        </div>
        {anyFilter && (
          <div className="active-filters">
            <span className="active-filters-count">{plural(list.length, 'airline')}</span>
            {chips.map((k) => (
              <button key={k} className="filter-chip" onClick={() => setFilters({ [k]: '' })} title={`Remove ${LABELS[k].toLowerCase()} filter`}>
                <span>{LABELS[k]}:</span> {k === 'country' && <Flag code={data?.find((a) => a.country === active.country)?.countryCode} />}{active[k]} <i aria-hidden="true">×</i>
              </button>
            ))}
            {t && (
              <button className="filter-chip" onClick={() => setText('')} title="Clear the search text">
                <span>Matching:</span> “{text.trim()}” <i aria-hidden="true">×</i>
              </button>
            )}
            <button className="active-filters-clear" onClick={() => { setText(''); navigate('/airlines') }}>Clear all</button>
          </div>
        )}
        {loading ? <Loading /> : (
          <div className="airline-grid">
            {list.map((a) => (
              <Link key={a.icao} href={`/airlines/${a.icao}`} className="airline-card" style={{ ['--brand' as string]: a.color }}>
                <div className="airline-card-logo">
                  <AirlineLogo code={a.icao} name={a.name} color={a.color} variant="full" badge={a.iata} />
                </div>
                <div className="airline-card-top">
                  <span className="codes"><b>{a.iata}</b> {a.icao}</span>
                  {a.alliance && <AllianceLogo name={a.alliance} className="in-card" withName />}
                </div>
                <strong>{a.name}</strong>
                <span className="muted airline-where"><span className="nowrap"><Flag code={a.countryCode} />{a.country}</span><span className="sep">|</span><span className="nowrap">Hubs: {a.hubs.slice(0, 3).join(', ')}</span></span>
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
