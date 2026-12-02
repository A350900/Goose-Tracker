import { useState } from 'react'
import type { AirlineDetail } from '../../shared/types.ts'
import { AllianceLogo } from '../components/AllianceLogo.tsx'
import { Flag } from '../components/Flag.tsx'
import { AirlineLogo } from '../components/AirlineLogo.tsx'
import { FleetBar } from '../components/FleetBar.tsx'
import { ErrorState, Loading, SampleBadge } from '../components/States.tsx'
import { fmt, useApi } from '../lib/api.ts'
import { Link } from '../lib/router.tsx'

const age = (built: string | null) => (built ? ((Date.now() - Date.parse(built)) / 3.156e10).toFixed(1) : '–')

export function Airline({ code }: { code: string }) {
  const { data: a, error, loading } = useApi<AirlineDetail>(`/api/airlines/${encodeURIComponent(code)}`)
  const [showAll, setShowAll] = useState(false)
  if (error) return <ErrorState message={error === 'Not found' ? `No airline with code ${code}.` : error} />
  if (loading || !a) return <Loading />

  const max = a.fleetTypes[0]?.count ?? 1
  const wide = a.fleetTypes.filter((x) => x.type.body === 'wide').reduce((s, x) => s + x.count, 0)
  const regs = showAll ? a.aircraft : a.aircraft.slice(0, 50)
  return (
    <main className="light page">
      <div className="airline-hero" style={{ ['--brand' as string]: a.color }}>
        <div className="container airline-hero-inner">
          <Link href="/airlines" className="crumb">← Airlines</Link>
          {/* the airline's logo on the left and its alliance's logo on the right, centred on one line */}
          <div className="airline-hero-logos">
            <AirlineLogo code={a.icao} name={a.name} color={a.color} variant="full" badge={a.iata} className="airline-hero-logo" />
            {a.alliance && <AllianceLogo name={a.alliance} className="hero-corner" quiet />}
          </div>
          <div className="airline-hero-row">
            <div>
              <span className="codes"><b>{a.iata}</b> {a.icao}</span>
              <h1>{a.name}</h1>
              <p className="muted airline-where"><Flag code={a.countryCode} />{a.country}<span className="sep">|</span>{a.region}{a.alliance ? <><span className="sep">|</span>{a.alliance}</> : null}</p>
              <div className="hub-list">
                <span className="hub-list-label">Hubs</span>
                {a.hubs.map((h, i) => <Link key={h} href={`/airports/${h}`} className={i === 0 ? 'is-main' : ''}>{h}</Link>)}
              </div>
            </div>
            <dl className="mini-stats">
              <div><dt>Aircraft</dt><dd>{fmt(a.total)}</dd></div>
              <div><dt>Types</dt><dd>{a.fleetTypes.length}</dd></div>
              <div><dt>Widebody</dt><dd>{Math.round((wide / a.total) * 100)}%</dd></div>
            </dl>
          </div>
        </div>
      </div>

      <div className="container">
        <section className="card">
          <div className="card-head"><h2>Fleet composition</h2><SampleBadge /></div>
          <FleetBar items={a.fleetTypes} />
        </section>

        <section className="card">
          <div className="card-head"><h2>Fleet by type</h2></div>
          <table className="table">
            <thead><tr><th>Type</th><th>ICAO</th><th>Body</th><th className="num">Aircraft</th><th className="bar-col" /></tr></thead>
            <tbody>
              {a.fleetTypes.map(({ type, count }) => (
                <tr key={type.id}>
                  <td><Link href={`/types/${type.id}`}>{type.name}</Link></td>
                  <td className="mono">{type.icao}</td>
                  <td className="muted">{type.body}</td>
                  <td className="num">{fmt(count)}</td>
                  <td className="bar-col"><span className="bar"><span style={{ width: `${(count / max) * 100}%` }} /></span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="card">
          <div className="card-head">
            <h2>Registrations</h2>
            {a.aircraft.length > 0 && <span className="muted">{fmt(a.aircraft.length)} aircraft from the OpenSky database</span>}
          </div>
          {a.aircraft.length === 0 ? (
            <p className="muted">
              No individual aircraft loaded yet. Run <code>goose data</code> (or <code>npm run data:import</code>) to download registrations.
            </p>
          ) : (
            <>
              <table className="table">
                <thead><tr><th>Registration</th><th>Type</th><th>Model</th><th>Serial</th><th>Built</th><th className="num">Age (yrs)</th></tr></thead>
                <tbody>
                  {regs.map((x) => (
                    <tr key={x.reg}>
                      <td><Link href={`/aircraft/${encodeURIComponent(x.reg)}`} className="mono">{x.reg}</Link></td>
                      <td className="mono">{x.typecode || '–'}</td>
                      <td>{x.model || '–'}</td>
                      <td className="mono">{x.serial || '–'}</td>
                      <td>{x.built ?? '–'}</td>
                      <td className="num">{age(x.built)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {a.aircraft.length > regs.length && (
                <button className="btn" onClick={() => setShowAll(true)}>Show all {fmt(a.aircraft.length)}</button>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  )
}
