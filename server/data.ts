// Loads data/*.json and keeps it fresh: edit a file and the next request sees it.
import { existsSync, readFileSync, statSync } from 'node:fs'
import { imageFor } from './images.ts'
import { join } from 'node:path'
import type {
  Aircraft, Airline, AirlineDetail, AirlineSummary, AircraftType, Airport, AirportDetail, Country, CountryDetail, SearchResult, Stats, TypeDetail, TypeSummary,
} from '../shared/types.ts'

const DATA = join(import.meta.dirname, '..', 'data')
const FILES = {
  airlines: join(DATA, 'airlines.json'),
  types: join(DATA, 'types.json'),
  aircraft: join(DATA, 'generated', 'aircraft.json'),
}

interface Db {
  asOf: string
  airlines: Airline[]
  types: AircraftType[]
  typeById: Map<string, AircraftType>
  aircraft: Aircraft[]
  aircraftSource: string | null
}

let db: Db | null = null
let stamp = ''

const mtime = (f: string) => (existsSync(f) ? statSync(f).mtimeMs : 0)

/** Reads a JSON data file; on a syntax error, says where it is. */
function readJson(file: string) {
  const text = readFileSync(file, 'utf8')
  try {
    return JSON.parse(text)
  } catch (err) {
    const pos = Number((err as Error).message.match(/position (\d+)/)?.[1])
    const line = Number.isFinite(pos) ? text.slice(0, pos).split('\n').length : null
    throw new Error(`${file.slice(DATA.length + 1)}${line ? ` line ${line}` : ''}: ${(err as Error).message}`)
  }
}

const REGIONS = new Set(['North America', 'Europe', 'Middle East', 'Asia-Pacific', 'Latin America', 'Africa'])

/** Problems in hand-edited airline entries, as readable sentences. */
function check(airlines: Airline[], typeIds: Set<string>): string[] {
  const problems: string[] = []
  const seen = new Map<string, string>()
  airlines.forEach((a, i) => {
    const who = a?.name ? `${a.name}` : `airline #${i + 1}`
    for (const f of ['icao', 'iata', 'name', 'country', 'countryCode', 'region', 'color'] as const) {
      if (typeof a?.[f] !== 'string' || !a[f]) problems.push(`${who}: "${f}" is missing`)
    }
    if (a?.countryCode && !/^[A-Z]{2}$/.test(a.countryCode)) problems.push(`${who}: "countryCode" should be 2 capital letters, like "US" (got "${a.countryCode}")`)
    if (a?.icao && !/^[A-Z0-9]{3}$/.test(a.icao)) problems.push(`${who}: "icao" should be 3 capital letters, like "DAL" (got "${a.icao}")`)
    if (!Array.isArray(a?.hubs) || !a.hubs.length) problems.push(`${who}: "hubs" should be a list of airport codes, largest first, like ["ATL", "DTW"]`)
    else if (a.hubs.some((h) => !/^[A-Z]{3}$/.test(h))) problems.push(`${who}: hubs should be 3-letter airport codes, like "ATL" (got ${JSON.stringify(a.hubs)})`)
    if (a?.region && !REGIONS.has(a.region)) problems.push(`${who}: "region" should be one of ${[...REGIONS].join(', ')} (got "${a.region}")`)
    if (a?.icao) {
      if (seen.has(a.icao)) problems.push(`${who}: ICAO code ${a.icao} is also used by ${seen.get(a.icao)}`)
      seen.set(a.icao, who)
    }
    if (!a?.fleet || typeof a.fleet !== 'object') problems.push(`${who}: "fleet" is missing`)
    else
      for (const [id, n] of Object.entries(a.fleet)) {
        if (!typeIds.has(id)) problems.push(`${who}: unknown aircraft "${id}" in fleet (use an "id" from data/types.json)`)
        if (typeof n !== 'number' || n < 0) problems.push(`${who}: "${id}" should be a number`)
      }
  })
  return problems
}

function load(): Db {
  const key = Object.values(FILES).map(mtime).join('|')
  if (db && key === stamp) return db
  stamp = key
  let a, t
  try {
    a = readJson(FILES.airlines)
    t = readJson(FILES.types)
  } catch (err) {
    console.error(`[data] ${(err as Error).message}`)
    if (db) {
      console.error('[data] keeping the previous data until this is fixed')
      return db
    }
    throw err
  }
  const typeIds = new Set<string>(t.types.map((x: AircraftType) => x.id))
  const problems = check(a.airlines, typeIds)
  for (const p of problems) console.warn(`[data] ${p}`)
  // Leave out entries that would break pages; everything else still shows.
  const airlines = (a.airlines as Airline[]).filter((x) => x?.icao && x.name && x.fleet && typeof x.fleet === 'object')
  for (const x of airlines) x.hubs = Array.isArray(x.hubs) ? x.hubs.filter((h) => typeof h === 'string') : []
  for (const x of airlines) x.fleet = Object.fromEntries(Object.entries(x.fleet).filter(([id, n]) => typeIds.has(id) && typeof n === 'number'))
  let aircraft: Aircraft[] = []
  let aircraftSource: string | null = null
  if (existsSync(FILES.aircraft)) {
    try {
      const g = JSON.parse(readFileSync(FILES.aircraft, 'utf8'))
      aircraft = g.aircraft
      aircraftSource = g.source ?? null
    } catch (err) {
      console.warn(`[data] could not read ${FILES.aircraft}: ${(err as Error).message}`)
    }
  }
  db = { asOf: a.asOf, airlines, types: t.types, typeById: new Map(t.types.map((x: AircraftType) => [x.id, x])), aircraft, aircraftSource }
  console.log(`[data] ${db.airlines.length} airlines, ${db.types.length} types, ${aircraft.length} registrations${problems.length ? ` (${problems.length} problem${problems.length > 1 ? 's' : ''} above)` : ''}`)
  return db
}

const sum = (r: Record<string, number>) => Object.values(r).reduce((s, n) => s + n, 0)

function summarize(a: Airline, d: Db): AirlineSummary {
  const { fleet, ...rest } = a
  return {
    ...rest,
    total: sum(fleet),
    types: Object.keys(fleet).length,
    widebodies: Object.entries(fleet).reduce((s, [id, n]) => s + (d.typeById.get(id)?.body === 'wide' ? n : 0), 0),
  }
}

function typeSummary(t: AircraftType, d: Db): TypeSummary {
  let total = 0
  let operators = 0
  for (const a of d.airlines) {
    const n = a.fleet[t.id] ?? 0
    if (n) { total += n; operators++ }
  }
  // the type's own picture (aircraft-images/), shown on the Aircraft types page
  return { ...t, image: imageFor('types', t), total, operators }
}

export function stats(): Stats {
  const d = load()
  return {
    airlines: d.airlines.length,
    aircraft: d.airlines.reduce((s, a) => s + sum(a.fleet), 0),
    types: d.types.length,
    countries: new Set(d.airlines.map((a) => a.country)).size,
    hubs: new Set(d.airlines.flatMap((a) => a.hubs)).size,
    registrations: d.aircraft.length,
    asOf: d.asOf,
    sample: true,
  }
}

export function airlines(): AirlineSummary[] {
  const d = load()
  return d.airlines.map((a) => summarize(a, d)).sort((x, y) => y.total - x.total)
}

export function airline(code: string): AirlineDetail | null {
  const d = load()
  const c = code.toUpperCase()
  const a = d.airlines.find((x) => x.icao === c || x.iata === c)
  if (!a) return null
  const fleetTypes = Object.entries(a.fleet)
    .map(([id, count]) => ({ type: d.typeById.get(id)!, count }))
    .filter((x) => x.type)
    .sort((x, y) => y.count - x.count)
  return {
    ...a,
    total: sum(a.fleet),
    fleetTypes,
    aircraft: d.aircraft.filter((x) => x.operator === a.icao).sort((x, y) => x.reg.localeCompare(y.reg)),
  }
}

export function types(): TypeSummary[] {
  const d = load()
  return d.types.map((t) => typeSummary(t, d))
}

export function type(id: string): TypeDetail | null {
  const d = load()
  const key = id.toLowerCase()
  const t = d.typeById.get(key) ?? d.types.find((x) => x.aliases?.includes(key))
  if (!t) return null
  const operatorList = d.airlines
    .filter((a) => a.fleet[t.id])
    .map((a) => ({ airline: summarize(a, d), count: a.fleet[t.id] }))
    .sort((x, y) => y.count - x.count)
  return { ...typeSummary(t, d), operatorList }
}

export function aircraftByReg(reg: string): Aircraft | null {
  const r = reg.toUpperCase().replace(/[^A-Z0-9]/g, '')
  return load().aircraft.find((a) => a.reg.replace(/[^A-Z0-9]/g, '') === r) ?? null
}

export function search(q: string): SearchResult {
  const d = load()
  const s = q.trim().toLowerCase()
  if (!s) return { airlines: [], types: [], airports: [], aircraft: [] }
  const compact = s.replace(/[^a-z0-9]/g, '')
  const hit = (...fields: string[]) => fields.some((f) => f.toLowerCase().includes(s) || f.toLowerCase().replace(/[^a-z0-9]/g, '').includes(compact))
  return {
    airlines: d.airlines.filter((a) => hit(a.name, a.icao, a.iata, a.country, ...(a.hubs ?? []))).map((a) => summarize(a, d)).slice(0, 10),
    types: d.types.filter((t) => hit(t.name, t.icao, t.id, t.family, t.variants ?? '', ...(t.aliases ?? []))).map((t) => typeSummary(t, d)).slice(0, 10),
    airports: airports().filter((a) => hit(a.iata, a.icao, a.name, a.city)).slice(0, 10),
    aircraft: compact.length >= 3 ? d.aircraft.filter((a) => hit(a.reg, a.icao24, a.serial)).slice(0, 20) : [],
  }
}

// ---------------------------------------------------------------- airports

/** World airport list (mwgg/Airports, MIT) by IATA code, and the busiest-airports ranking. Loaded once. */
let world: Map<string, Omit<Airport, 'airlines' | 'airlineCodes' | 'region'>> | null = null
function worldAirports() {
  if (world) return world
  const raw: Record<string, [string, string, string, string, number, number, string]> = JSON.parse(readFileSync(join(DATA, 'airports-world.json'), 'utf8'))
  const ranks: Record<string, number> = JSON.parse(readFileSync(join(DATA, 'airport-ranks.json'), 'utf8')).ranks
  const fixes: Record<string, { name?: string; city?: string; aliases?: string[] }> = JSON.parse(readFileSync(join(DATA, 'airport-overrides.json'), 'utf8')).airports
  world = new Map()
  for (const [icao, [iata, name, city, country, lat, lon, tz]] of Object.entries(raw)) {
    if (!iata || world.has(iata)) continue
    const f = fixes[iata] ?? {}
    world.set(iata, { iata, icao, name: f.name ?? name, city: f.city ?? city, country, lat, lon, tz, rank: ranks[iata], aliases: [...(f.name && f.name !== name ? [name] : []), ...(f.aliases ?? [])] })
  }
  return world
}

/** Every hub airport of every airline: IATA -> airlines there (with the hub's position in each airline's list). */
function hubIndex(d: Db) {
  const idx = new Map<string, { airline: Airline; position: number }[]>()
  for (const a of d.airlines) a.hubs.forEach((h, i) => idx.set(h, [...(idx.get(h) ?? []), { airline: a, position: i + 1 }]))
  return idx
}

function airportSummary(iata: string, list: { airline: Airline; position: number }[]): Airport | null {
  const w = worldAirports().get(iata)
  if (!w) return null
  const sorted = [...list].sort((x, y) => x.position - y.position || sum(y.airline.fleet) - sum(x.airline.fleet))
  return { ...w, region: sorted[0].airline.region, airlines: list.length, airlineCodes: sorted.map((x) => x.airline.icao) }
}

export function airports(): Airport[] {
  const d = load()
  const out: Airport[] = []
  for (const [iata, list] of hubIndex(d)) {
    const a = airportSummary(iata, list)
    if (a) out.push(a)
    else console.warn(`[data] hub ${iata} is not in data/airports-world.json`)
  }
  return out.sort((x, y) => y.airlines - x.airlines || (x.rank ?? 999) - (y.rank ?? 999) || x.iata.localeCompare(y.iata))
}

export function airport(code: string): AirportDetail | null {
  const d = load()
  const c = code.toUpperCase()
  const iata = c.length === 4 ? [...worldAirports().values()].find((a) => a.icao === c)?.iata : c
  const list = iata ? hubIndex(d).get(iata) : undefined
  if (!iata || !list) return null
  const base = airportSummary(iata, list)
  if (!base) return null
  const hubFor = list
    .map(({ airline, position }) => ({ airline: summarize(airline, d), position, hubs: airline.hubs.length }))
    .sort((x, y) => x.position - y.position || y.airline.total - x.airline.total)
  return { ...base, hubFor, mainHubAircraft: hubFor.filter((h) => h.position === 1).reduce((s, h) => s + h.airline.total, 0) }
}

// ---------------------------------------------------------------- countries

/** Countries of the airlines on the site (by the airlines' countryCode). */
export function countries(): Country[] {
  const d = load()
  const hubs = airports()
  const byCode = new Map<string, Airline[]>()
  for (const a of d.airlines) byCode.set(a.countryCode, [...(byCode.get(a.countryCode) ?? []), a])
  return [...byCode]
    .map(([code, list]) => {
      const sorted = [...list].sort((x, y) => sum(y.fleet) - sum(x.fleet))
      return {
        code,
        name: sorted[0].country,
        region: sorted[0].region,
        airlines: list.length,
        aircraft: list.reduce((n, a) => n + sum(a.fleet), 0),
        hubs: hubs.filter((h) => h.country === code).length,
        airlineCodes: sorted.map((a) => a.icao),
      }
    })
    .sort((x, y) => y.aircraft - x.aircraft)
}

export function country(code: string): CountryDetail | null {
  const d = load()
  const c = countries().find((x) => x.code === code.toUpperCase())
  if (!c) return null
  const list = d.airlines.filter((a) => a.countryCode === c.code)
  const counts = new Map<string, number>()
  for (const a of list) for (const [id, n] of Object.entries(a.fleet)) counts.set(id, (counts.get(id) ?? 0) + n)
  return {
    ...c,
    airlineList: list.map((a) => summarize(a, d)).sort((x, y) => y.total - x.total),
    hubList: airports().filter((h) => h.country === c.code).sort((x, y) => (x.rank ?? 999) - (y.rank ?? 999) || y.airlines - x.airlines),
    topTypes: [...counts].map(([id, count]) => ({ type: d.typeById.get(id)!, count })).filter((x) => x.type).sort((x, y) => y.count - x.count),
  }
}

export function health() {
  const d = load()
  return { ok: true, registrations: d.aircraft.length, registrationsSource: d.aircraftSource }
}
