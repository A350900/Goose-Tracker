import type { TypeDetail } from '../../shared/types.ts'
import { Flag } from '../components/Flag.tsx'
import { AirlineLogo } from '../components/AirlineLogo.tsx'
import { ManufacturerLogo } from '../components/ManufacturerLogo.tsx'
import { useTrimmed } from '../lib/trimLogo.ts'
import { ErrorState, Loading, SampleBadge } from '../components/States.tsx'
import { fmt, useApi } from '../lib/api.ts'
import { Link } from '../lib/router.tsx'

const BODY = { narrow: 'Narrowbody', wide: 'Widebody', regional: 'Regional' } as const

export function Type({ id }: { id: string }) {
  const { data: t, error, loading } = useApi<TypeDetail>(`/api/types/${encodeURIComponent(id)}`)
  // the picture with any empty margins cropped off, so every type's picture fills the same space
  const picture = useTrimmed(t?.image)
  if (error) return <ErrorState message={error === 'Not found' ? `No aircraft type "${id}".` : error} />
  if (loading || !t) return <Loading />
  const max = t.operatorList[0]?.count ?? 1
  return (
    <main className="light page">
      {/* same header layout as the airline and airport pages */}
      <div className="airline-hero type-page-hero" style={{ ['--brand' as string]: 'var(--coral)' }}>
        <div className="container airline-hero-inner">
          <Link href="/types" className="crumb">← Aircraft types</Link>
          <div className="airline-hero-logos">
            <ManufacturerLogo maker={t.maker} className="airline-hero-logo" />
            {/* the type's picture from aircraft-images/, top right */}
            {t.image && (
              <div className="type-hero-picture">
                <img className={picture ? 'is-ready' : ''} src={picture ?? t.image} alt={t.name} />
              </div>
            )}
          </div>
          <div className="airline-hero-row">
            <div>
              <span className="codes"><b>{t.icao}</b> {t.family} family</span>
              <h1>{t.name}</h1>
              <p className="muted airline-where">
                {t.maker}<span className="sep">|</span>{BODY[t.body]}<span className="sep">|</span>{t.inProduction ? 'In production' : 'Production ended'}
                {t.variants && <><span className="sep">|</span>Includes {t.variants}</>}
              </p>
            </div>
            <dl className="mini-stats">
              <div><dt>Aircraft</dt><dd>{fmt(t.total)}</dd></div>
              <div><dt>Airlines</dt><dd>{t.operators}</dd></div>
              <div><dt>First flight</dt><dd>{t.firstFlight}</dd></div>
            </dl>
          </div>
        </div>
      </div>
      <div className="container">
        <dl className="spec-grid">
          <div><dt>ICAO code</dt><dd className="mono">{t.icao}</dd></div>
          <div><dt>Typical seats</dt><dd>{t.seats}</dd></div>
          <div><dt>Range</dt><dd>{fmt(t.rangeKm)} km</dd></div>
          <div><dt>First flight</dt><dd>{t.firstFlight}</dd></div>
          <div><dt>Body</dt><dd>{BODY[t.body]}</dd></div>
          <div><dt>Manufacturer</dt><dd>{t.maker}</dd></div>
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
