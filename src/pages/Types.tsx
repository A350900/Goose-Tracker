import { useMemo, useState } from 'react'
import type { TypeSummary } from '../../shared/types.ts'
import { PlaneIcon } from '../components/Icons.tsx'
import { ErrorState, Loading } from '../components/States.tsx'
import { fmt, useApi } from '../lib/api.ts'
import { Link } from '../lib/router.tsx'

const BODIES = { '': 'All', narrow: 'Narrowbody', wide: 'Widebody', regional: 'Regional' } as const

export function Types() {
  const { data, error, loading } = useApi<TypeSummary[]>('/api/types')
  const [maker, setMaker] = useState('')
  const [body, setBody] = useState<keyof typeof BODIES>('')
  const makers = useMemo(() => [...new Set((data ?? []).map((t) => t.maker))].sort(), [data])
  const list = (data ?? []).filter((t) => (!maker || t.maker === maker) && (!body || t.body === body))
  const max = Math.max(1, ...list.map((t) => t.total))

  if (error) return <ErrorState message={error} />
  return (
    <main className="light page">
      <div className="container">
        <div className="page-head">
          <div>
            <p className="eyebrow">Aircraft types</p>
            <h1>Types in service</h1>
          </div>
        </div>
        <div className="toolbar">
          <div className="segmented">
            <button className={!maker ? 'is-active' : ''} onClick={() => setMaker('')}>All makers</button>
            {makers.map((m) => <button key={m} className={maker === m ? 'is-active' : ''} onClick={() => setMaker(m)}>{m}</button>)}
          </div>
          <div className="segmented">
            {Object.entries(BODIES).map(([k, v]) => (
              <button key={k} className={body === k ? 'is-active' : ''} onClick={() => setBody(k as keyof typeof BODIES)}>{v}</button>
            ))}
          </div>
        </div>
        {loading ? <Loading /> : (
          <div className="card">
            <table className="table">
              <thead>
                <tr><th>Type</th><th>ICAO</th><th>Seats</th><th className="num">Range</th><th className="num">First flight</th><th className="num">In these fleets</th><th className="bar-col" /></tr>
              </thead>
              <tbody>
                {list.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <div className="type-row-name">
                        {/* the type's picture from aircraft-images/ (a plane icon until there is one) */}
                        <Link href={`/types/${t.id}`} className="type-thumb" tabIndex={-1} aria-hidden="true">
                          {t.image ? <img src={t.image} alt="" loading="lazy" /> : <PlaneIcon />}
                        </Link>
                        <Link href={`/types/${t.id}`}>{t.name}</Link>
                        {t.inProduction && <span className="badge badge-soft">in production</span>}
                      </div>
                    </td>
                    <td className="mono">{t.icao}</td>
                    <td>{t.seats}</td>
                    <td className="num">{fmt(t.rangeKm)} km</td>
                    <td className="num">{t.firstFlight}</td>
                    <td className="num">{fmt(t.total)}</td>
                    <td className="bar-col"><span className="bar"><span style={{ width: `${(t.total / max) * 100}%` }} /></span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  )
}
