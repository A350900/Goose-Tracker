import type { TypeDetail } from '../../shared/types.ts'
import { Flag } from '../components/Flag.tsx'
import { AirlineLogo } from '../components/AirlineLogo.tsx'
import { ErrorState, Loading, SampleBadge } from '../components/States.tsx'
import { fmt, useApi } from '../lib/api.ts'
import { Link } from '../lib/router.tsx'

export function Type({ id }: { id: string }) {
  const { data: t, error, loading } = useApi<TypeDetail>(`/api/types/${encodeURIComponent(id)}`)
  if (error) return <ErrorState message={error === 'Not found' ? `No aircraft type "${id}".` : error} />
  if (loading || !t) return <Loading />
  const max = t.operatorList[0]?.count ?? 1
  return (
    <main className="light page">
      <div className={`type-hero${t.image ? ' has-image' : ''}`} style={t.image ? { backgroundImage: `url(${t.image})` } : undefined}>
        <div className="container">
          <Link href="/types" className="crumb">← Aircraft types</Link>
          <p className="eyebrow">{t.maker} · {t.family} family</p>
          <h1>{t.name}</h1>
        </div>
      </div>
      <div className="container">
        <dl className="spec-grid">
          <div><dt>ICAO code</dt><dd className="mono">{t.icao}</dd></div>
          <div><dt>Typical seats</dt><dd>{t.seats}</dd></div>
          <div><dt>Range</dt><dd>{fmt(t.rangeKm)} km</dd></div>
          <div><dt>First flight</dt><dd>{t.firstFlight}</dd></div>
          <div><dt>Body</dt><dd>{{ narrow: "Narrowbody", wide: "Widebody", regional: "Regional" }[t.body]}</dd></div>
          <div><dt>Production</dt><dd>{t.inProduction ? 'In production' : 'Ended'}</dd></div>
        </dl>
        <section className="card">
          <div className="card-head">
            <h2>Operators</h2>
            <span className="muted">{fmt(t.total)} aircraft with {t.operators} airlines <SampleBadge /></span>
          </div>
          {t.operatorList.length === 0 ? <p className="muted">None of the airlines in Goose Tracker fly this type.</p> : (
            <table className="table">
              <thead><tr><th>Airline</th><th>Country</th><th className="num">Aircraft</th><th className="bar-col" /></tr></thead>
              <tbody>
                {t.operatorList.map(({ airline: a, count }) => (
                  <tr key={a.icao}>
                    <td><Link href={`/airlines/${a.icao}`} className="with-mark"><AirlineLogo code={a.icao} name={a.name} color={a.color} variant="inline" />{a.name}</Link></td>
                    <td className="muted"><Flag code={a.countryCode} />{a.country}</td>
                    <td className="num">{fmt(count)}</td>
                    <td className="bar-col"><span className="bar"><span style={{ width: `${(count / max) * 100}%` }} /></span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </main>
  )
}
