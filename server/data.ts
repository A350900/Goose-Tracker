// Loads data/*.json and keeps it fresh: edit a file and the next request sees it.
import { existsSync, readFileSync, statSync } from 'node:fs'
import { fleetImages } from './images.ts'
import { join } from 'node:path'
import type {
  Aircraft, Airline, AirlineDetail, AirlineSummary, AircraftType, SearchResult, Stats, TypeDetail, TypeSummary,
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

function load(): Db {
  const key = Object.values(FILES).map(mtime).join('|')
  if (db && key === stamp) return db
  const a = JSON.parse(readFileSync(FILES.airlines, 'utf8'))
  const t = JSON.parse(readFileSync(FILES.types, 'utf8'))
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
  db = { asOf: a.asOf, airlines: a.airlines, types: t.types, typeById: new Map(t.types.map((x: AircraftType) => [x.id, x])), aircraft, aircraftSource }
  stamp = key
  console.log(`[data] ${db.airlines.length} airlines, ${db.types.length} types, ${aircraft.length} registrations`)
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
  return { ...t, image: fleetImages()[t.icao.toUpperCase()], total, operators }
}

export function stats(): Stats {
  const d = load()
  return {
    airlines: d.airlines.length,
    aircraft: d.airlines.reduce((s, a) => s + sum(a.fleet), 0),
    types: d.types.length,
    countries: new Set(d.airlines.map((a) => a.country)).size,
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
  const t = d.typeById.get(id.toLowerCase())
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
  if (!s) return { airlines: [], types: [], aircraft: [] }
  const compact = s.replace(/[^a-z0-9]/g, '')
  const hit = (...fields: string[]) => fields.some((f) => f.toLowerCase().includes(s) || f.toLowerCase().replace(/[^a-z0-9]/g, '').includes(compact))
  return {
    airlines: d.airlines.filter((a) => hit(a.name, a.icao, a.iata, a.country, a.hub)).map((a) => summarize(a, d)).slice(0, 10),
    types: d.types.filter((t) => hit(t.name, t.icao, t.id, t.family)).map((t) => typeSummary(t, d)).slice(0, 10),
    aircraft: compact.length >= 3 ? d.aircraft.filter((a) => hit(a.reg, a.icao24, a.serial)).slice(0, 20) : [],
  }
}

export function health() {
  const d = load()
  return { ok: true, registrations: d.aircraft.length, registrationsSource: d.aircraftSource }
}
