import type { AirlineSummary, Stats, TypeSummary } from '../../shared/types.ts'
import { AirlineLogo } from '../components/AirlineLogo.tsx'
import { HeroSlideshow } from '../components/HeroSlideshow.tsx'
import { Arrow } from '../components/Icons.tsx'
import { SearchBox } from '../components/SearchBox.tsx'
import { SampleBadge } from '../components/States.tsx'
import { TopNav } from '../components/TopNav.tsx'
import { fmt, useApi } from '../lib/api.ts'
import { Link } from '../lib/router.tsx'

const REGIONS = ['North America', 'Europe', 'Middle East', 'Asia-Pacific', 'Latin America']

export function Home() {
  const stats = useApi<Stats>('/api/stats')
  const airlines = useApi<AirlineSummary[]>('/api/airlines')
  const types = useApi<TypeSummary[]>('/api/types')

  const top = airlines.data?.slice(0, 10) ?? []
  const max = top[0]?.total ?? 1
  // Types with a photo in public/fleet that someone flies; one card per photo
  // (types sharing an ICAO code, like the A321neo and A321XLR, share one).
  const featured = [...(types.data ?? [])]
    .filter((t) => t.image && t.total > 0)
    .sort((a, b) => b.total - a.total)
    .filter((t, i, all) => all.findIndex((x) => x.image === t.image) === i)
  const popular = [...(types.data ?? [])].sort((a, b) => b.total - a.total).slice(0, 8)

  return (
    <>
      <div className="home-top">
        <TopNav />
        <HeroSlideshow>
          <h1 className="hero-title">
            Every airliner,
            <br />
            <em>every fleet.</em>
          </h1>
          <p className="hero-sub">Track the fleets of the world's major airlines by airline, aircraft type or registration.</p>
          <SearchBox placeholder="Search an airline, type or registration" />
          <div className="hero-chips">
            {['A350-900', '787-9', 'A321XLR', '777-300ER'].map((q) => (
              <Link key={q} href={`/types/${q.toLowerCase()}`}>{q}</Link>
            ))}
          </div>
        </HeroSlideshow>
      </div>

      <div className="container">
        <div className="stats-wrap">
        {/* walking geese standing on top of the stats bar, facing different ways */}
        <img className="goose-walker goose-on-stats goose-a" src="/brand/goose-coral.png" alt="" width={103} height={120} />
        <img className="goose-walker goose-on-stats goose-b" src="/brand/goose-coral.png" alt="" width={103} height={120} />
        <img className="goose-walker goose-on-stats goose-c" src="/brand/goose-coral.png" alt="" width={103} height={120} />
        <dl className="stats">
          <div><dt>Airlines</dt><dd>{stats.data ? fmt(stats.data.airlines) : '–'}</dd></div>
          <div><dt>Aircraft in fleets</dt><dd>{stats.data ? fmt(stats.data.aircraft) : '–'}</dd></div>
          <div><dt>Aircraft types</dt><dd>{stats.data ? fmt(stats.data.types) : '–'}</dd></div>
          <div><dt>Countries</dt><dd>{stats.data ? fmt(stats.data.countries) : '–'}</dd></div>
        </dl>
        </div>
      </div>

      <main className="light">
        <section className="container section">
          <div className="section-head">
            <div>
              <p className="eyebrow">Largest fleets</p>
              <h2>Who flies the most aircraft</h2>
            </div>
            <div className="section-head-side">
              <SampleBadge />
              <Link href="/airlines" className="more">All airlines <Arrow /></Link>
            </div>
          </div>
          <ol className="ranking">
            <li className="ranking-head" aria-hidden="true">
              <span />
              <span>Airline</span>
              <span>3 largest hubs</span>
              <span>Fleet size</span>
              <span className="ranking-val">Aircraft</span>
            </li>
            {top.map((a, i) => (
              <li key={a.icao}>
                <Link href={`/airlines/${a.icao}`}>
                  <span className="ranking-pos">{i + 1}</span>
                  <span className="ranking-name">
                    <AirlineLogo code={a.icao} name={a.name} color={a.color} variant="inline" />
                    {a.name}
                    <small>{a.country}</small>
                  </span>
                  <span className="ranking-hubs">
                    {a.hubs.slice(0, 3).map((h) => <b key={h}>{h}</b>)}
                  </span>
                  <span className="ranking-bar"><span style={{ width: `${(a.total / max) * 100}%` }} /></span>
                  <span className="ranking-val">{fmt(a.total)}</span>
                </Link>
              </li>
            ))}
          </ol>
          <div className="chips">
            <span className="chips-label">Browse by region</span>
            {REGIONS.map((r) => (
              <Link key={r} href={`/airlines?region=${encodeURIComponent(r)}`} className="chip">{r}</Link>
            ))}
          </div>
        </section>

        <section className="container section">
          <div className="section-head">
            <div>
              <p className="eyebrow">Aircraft types</p>
              <h2>Who flies what</h2>
            </div>
            <Link href="/types" className="more">All types <Arrow /></Link>
          </div>
          <div className="type-cards">
            {featured.map((t) => (
              <Link key={t.id} href={`/types/${t.id}`} className="type-card">
                <img src={t.image} alt={t.name} loading="lazy" />
                <div>
                  <strong>{t.name}</strong>
                  <span>{fmt(t.total)} aircraft · {t.operators} airlines</span>
                </div>
              </Link>
            ))}
          </div>
          <h3 className="subhead">Most common in these fleets</h3>
          <div className="type-tiles">
            {popular.map((t) => (
              <Link key={t.id} href={`/types/${t.id}`} className="type-tile">
                <span className="type-tile-code">{t.icao}</span>
                <strong>{t.name}</strong>
                <span>{fmt(t.total)} aircraft</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="container section">
          <div className="cta">
            <div>
              <h2>Look up any registration</h2>
              <p>
                Run <code>goose data</code> once to download individual aircraft (registration, serial number, build date) for every airline
                here{stats.data?.registrations ? <>. <b>{fmt(stats.data.registrations)}</b> loaded so far.</> : '.'}
              </p>
            </div>
            <SearchBox size="small" placeholder="e.g. N801NW or 9V-SMF" />
          </div>
        </section>
      </main>
    </>
  )
}
