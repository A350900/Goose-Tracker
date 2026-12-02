import type { AircraftType } from '../../shared/types.ts'
import { fmt } from '../lib/api.ts'

// Fixed order of series colours; families are grouped so neighbours differ clearly.
const SERIES = ['#ff7a59', '#cdb9ea', '#f2b84b', '#6c4fa3', '#3aa58f', '#d94f70', '#4f86c6', '#a1887f', '#8fbf4d', '#b07cd8']

/** One horizontal bar split by aircraft type, with a legend. */
export function FleetBar({ items }: { items: { type: AircraftType; count: number }[] }) {
  const total = items.reduce((s, x) => s + x.count, 0)
  // Group by family so the bar stays readable for big mixed fleets.
  const fam = new Map<string, number>()
  for (const x of items) fam.set(`${x.type.maker} ${x.type.family}`, (fam.get(`${x.type.maker} ${x.type.family}`) ?? 0) + x.count)
  const groups = [...fam].sort((a, b) => b[1] - a[1])
  return (
    <div className="fleetbar">
      <div className="fleetbar-bar" role="img" aria-label={groups.map(([k, v]) => `${k}: ${v}`).join(', ')}>
        {groups.map(([k, v], i) => (
          <span key={k} style={{ width: `${(v / total) * 100}%`, background: SERIES[i % SERIES.length] }} title={`${k}: ${fmt(v)}`} />
        ))}
      </div>
      <ul className="fleetbar-legend">
        {groups.map(([k, v], i) => (
          <li key={k}>
            <i style={{ background: SERIES[i % SERIES.length] }} />
            {k} <b>{fmt(v)}</b> <small>{Math.round((v / total) * 100)}%</small>
          </li>
        ))}
      </ul>
    </div>
  )
}
