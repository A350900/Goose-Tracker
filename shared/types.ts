// Shapes shared by the API server (server/) and the website (src/).

export type Region = 'North America' | 'Europe' | 'Middle East' | 'Asia-Pacific' | 'Latin America' | 'Africa'

export interface AircraftType {
  id: string
  name: string
  icao: string
  family: string
  maker: string
  body: 'narrow' | 'wide' | 'regional'
  seats: string
  rangeKm: number
  firstFlight: number
  inProduction: boolean
  image?: string
}

export interface Airline {
  icao: string
  iata: string
  name: string
  country: string
  region: Region
  alliance: string | null
  /** Hubs and focus cities, largest first (IATA airport codes). Cards and lists show the first 3; the airline's page shows all. */
  hubs: string[]
  color: string
  /** Other names, so logo files named the way Wikipedia names them are recognised (e.g. "ANA") */
  aliases?: string[]
  /** type id -> number of aircraft */
  fleet: Record<string, number>
}

/** One airframe (from the OpenSky aircraft database, see scripts/import-opensky.mjs). */
export interface Aircraft {
  reg: string
  icao24: string
  typecode: string
  model: string
  serial: string
  built: string | null
  operator: string // airline ICAO
}

export interface AirlineSummary extends Omit<Airline, 'fleet'> {
  total: number
  types: number
  widebodies: number
}

export interface AirlineDetail extends Airline {
  total: number
  fleetTypes: { type: AircraftType; count: number }[]
  aircraft: Aircraft[]
}

export interface TypeSummary extends AircraftType {
  total: number
  operators: number
}

export interface TypeDetail extends TypeSummary {
  operatorList: { airline: AirlineSummary; count: number }[]
}

export interface Stats {
  airlines: number
  aircraft: number
  types: number
  countries: number
  registrations: number
  asOf: string
  sample: boolean
}

export interface SearchResult {
  airlines: AirlineSummary[]
  types: TypeSummary[]
  aircraft: Aircraft[]
}
