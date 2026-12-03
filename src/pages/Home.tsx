import type { AirlineSummary, Airport, Stats, TypeSummary } from '../../shared/types.ts'
import { Flag } from '../components/Flag.tsx'
import { AirlineLogo } from '../components/AirlineLogo.tsx'
import { AirportLogo } from '../components/AirportLogo.tsx'
import { HeroSlideshow } from '../components/HeroSlideshow.tsx'
import { Arrow } from '../components/Icons.tsx'
import { ScrollList } from '../components/ScrollList.tsx'
import { SearchBox } from '../components/SearchBox.tsx'
import { TILES } from '../config/tiles.ts'
import { SampleBadge } from '../components/States.tsx'
import { TopNav } from '../components/TopNav.tsx'
import { fmt, useApi } from '../lib/api.ts'
import { countryName, timeIn, useMinuteClock } from '../lib/clock.ts'
import { Link } from '../lib/router.tsx'

const REGIONS = ['North America', 'Europe', 'Middle East', 'Asia-Pacific', 'Latin America']

export function Home() {
  const stats = useApi<Stats>('/api/stats')
  const airlines = useApi<AirlineSummary[]>('/api/airlines')
  const types = useApi<TypeSummary[]>('/api/types')
  const airports = useApi<Airport[]>('/api/airports')
  const now = useMinuteClock()

  // top 50; the list box shows 10 at a time and scrolls
  const top = airlines.data?.slice(0, 50) ?? []
  const max = top[0]?.total ?? 1
  // "Who flies what" tiles: the list in config/tiles.ts, pictures from public/fleet/
  const tilePics = useApi<Record<string, string>>('/api/images/tiles').data ?? {}
  const tiles = TILES.map((id) => (types.data ?? []).find((t) => t.id === id)).filter((t): t is TypeSummary => !!t)
  // The airline hubs that rank highest among the world's busiest airports
  const busiest = (airports.data ?? []).filter((a) => a.rank).sort((a, b) => a.rank! - b.rank!).slice(0, 50)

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
            {['A350-900', '787-9', 'A321neo', '777-300ER'].map((q) => (
              <Link key={q} href={`/types/${q.toLowerCase()}`}>{q}</Link>
            ))}
          </div>
        </HeroSlideshow>
      </div>

      <div className="container">
        <div className="stats-wrap">
        <dl className="stats">
          <div><dt>Airlines</dt><dd>{stats.data ? fmt(stats.data.airlines) : '–'}</dd></div>
          <div><dt>Aircraft in fleets</dt><dd>{stats.data ? fmt(stats.data.aircraft) : '–'}</dd></div>
          <div><dt>Aircraft types</dt><dd>{stats.data ? fmt(stats.data.types) : '–'}</dd></div>
          <div><dt>Hubs</dt><dd>{stats.data ? fmt(stats.data.hubs) : '–'}</dd></div>
          <Link href="/countries" className="stat-link"><dt>Countries</dt><dd>{stats.data ? fmt(stats.data.countries) : '–'}</dd></Link>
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
          <ScrollList className="ranking">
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
                    <span className="ranking-airport-code ranking-iata">{a.iata}</span>
                    {a.name}
                    <small><Flag code={a.countryCode} />{a.country}</small>
                  </span>
                  <span className="ranking-hubs">
                    {a.hubs.slice(0, 3).map((h) => <b key={h}>{h}</b>)}
                  </span>
                  <span className="ranking-bar"><span style={{ width: `${(a.total / max) * 100}%` }} /></span>
                  <span className="ranking-val">{fmt(a.total)}</span>
                </Link>
              </li>
            ))}
          </ScrollList>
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
            {tiles.map((t) => {
              const pic = tilePics[t.id.toUpperCase()] ?? tilePics[t.icao.toUpperCase()]
              return (
              <Link key={t.id} href={`/types/${t.id}`} className={`type-card${pic ? '' : ' no-picture'}`}>
                {pic && <img src={pic} alt={t.name} loading="lazy" />}
                <div>
                  <strong>{t.name}</strong>
                  <span>{fmt(t.total)} aircraft · {t.operators} airlines</span>
                </div>
              </Link>
              )
            })}
          </div>
        </section>

        <section className="container section">
          <div className="section-head">
            <div>
              <p className="eyebrow">Busiest airports</p>
              <h2>Who has the world's busiest hubs</h2>
            </div>
            <Link href="/airports" className="more">All airports <Arrow /></Link>
          </div>
          <ScrollList className="ranking ranking-airports">
            <li className="ranking-head" aria-hidden="true">
              <span />
              <span>Airport</span>
              <span>City</span>
              <span>Hub for</span>
              <span className="ranking-val">Time</span>
            </li>
            {busiest.map((a, i) => (
              <li key={a.iata}>
                <Link href={`/airports/${a.iata}`}>
                  <span className="ranking-pos ranking-pos-world">
                    {i + 1}
                    <small title="Rank among all the world's airports by passengers (2024)">#{a.rank} world</small>
                  </span>
                  <span className="ranking-name">
                    <span className="ranking-airport-logo"><AirportLogo iata={a.iata} name={a.name} /></span>
                    <span className="ranking-airport-code">{a.iata}</span>
                    <span className="ranking-airport-name" title={a.name}>{a.name}</span>
                  </span>
                  <span className="ranking-city"><Flag code={a.country} />{a.city}, {countryName(a.country)}</span>
                  <span className="ranking-hubs">
                    {/* up to 4 codes; with more, 3 codes and "+N" (hover for the rest) */}
                    {a.airlineCodes.slice(0, a.airlineCodes.length > 4 ? 3 : 4).map((c) => <b key={c}>{c}</b>)}
                    {a.airlineCodes.length > 4 && <i className="more-codes" title={a.airlineCodes.slice(3).join(', ')}>+{a.airlineCodes.length - 3}</i>}
                  </span>
                  <span className="ranking-val ranking-time">{timeIn(a.tz, now)}</span>
                </Link>
              </li>
            ))}
          </ScrollList>
          <p className="ranking-note muted">The busiest airports that are a hub for an airline on Goose Tracker, by passengers (approximate 2024 figures). The tag shows each airport's rank among all the world's airports.</p>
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
