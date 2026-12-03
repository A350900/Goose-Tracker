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
  /** Variants counted under this type, e.g. "A321LR, A321XLR" */
  variants?: string
  /** Other type ids that lead here (old links, search) */
  aliases?: string[]
  image?: string
}

export interface Airline {
  icao: string
  iata: string
  name: string
  country: string
  /** ISO 3166 code, e.g. "US" (for the flag) */
  countryCode: string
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
  /** hub airports across all airlines */
  hubs: number
  registrations: number
  asOf: string
  sample: boolean
}

export interface SearchResult {
  airlines: AirlineSummary[]
  types: TypeSummary[]
  airports: Airport[]
  aircraft: Aircraft[]
}

/** An airport that is a hub for at least one airline on the site. */
export interface Airport {
  iata: string
  icao: string
  name: string
  city: string
  /** ISO country code, e.g. "US" */
  country: string
  lat: number
  lon: number
  /** IANA time zone, e.g. "America/New_York" */
  tz: string
  /** Other names (old official names, common short names) */
  aliases?: string[]
  /** Rank among the world's busiest airports by passengers (approx. 2024), if in the top 100 */
  rank?: number
  /** Region of the airlines based there */
  region: Region
  /** How many airlines on the site use it as a hub */
  airlines: number
  /** Those airlines' ICAO codes, airlines whose main hub it is first */
  airlineCodes: string[]
}

export interface AirportDetail extends Airport {
  /** Airlines with a hub here; position 1 = the airline's largest hub */
  hubFor: { airline: AirlineSummary; position: number; hubs: number }[]
  /** Aircraft in the fleets of airlines whose main hub this is */
  mainHubAircraft: number
}

/** A country with at least one airline on the site. */
export interface Country {
  /** ISO code, e.g. "US" */
  code: string
  name: string
  region: Region
  airlines: number
  aircraft: number
  /** hub airports located in this country */
  hubs: number
  /** airline ICAO codes, largest fleet first */
  airlineCodes: string[]
}

export interface CountryDetail extends Country {
  airlineList: AirlineSummary[]
  hubList: Airport[]
  /** aircraft types flown by this country's airlines, most aircraft first */
  topTypes: { type: AircraftType; count: number }[]
}
