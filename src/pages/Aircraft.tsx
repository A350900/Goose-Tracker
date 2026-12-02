import type { Aircraft as AircraftT } from '../../shared/types.ts'
import { ErrorState, Loading } from '../components/States.tsx'
import { useApi } from '../lib/api.ts'
import { Link } from '../lib/router.tsx'

export function Aircraft({ reg }: { reg: string }) {
  const { data: a, error, loading } = useApi<AircraftT>(`/api/aircraft/${encodeURIComponent(reg)}`)
  if (error) return <ErrorState message={error === 'Not found' ? `${reg} is not in the downloaded registrations.` : error} />
  if (loading || !a) return <Loading />
  return (
    <main className="light page">
      <div className="container">
        <Link href={`/airlines/${a.operator}`} className="crumb">← {a.operator} fleet</Link>
        <div className="page-head"><div><p className="eyebrow">Registration</p><h1 className="mono">{a.reg}</h1></div></div>
        <dl className="spec-grid">
          <div><dt>Model</dt><dd>{a.model || '–'}</dd></div>
          <div><dt>Type code</dt><dd className="mono">{a.typecode || '–'}</dd></div>
          <div><dt>Serial (MSN)</dt><dd className="mono">{a.serial || '–'}</dd></div>
          <div><dt>Built</dt><dd>{a.built ?? '–'}</dd></div>
          <div><dt>Mode S (ICAO 24-bit)</dt><dd className="mono">{a.icao24}</dd></div>
          <div><dt>Operator</dt><dd><Link href={`/airlines/${a.operator}`}>{a.operator}</Link></dd></div>
        </dl>
        <p className="muted">Source: OpenSky Network aircraft database.</p>
      </div>
    </main>
  )
}
