// Airport logos: your own files in airport-logos/ (named LAX.svg, KLAX.svg, or
// the way Wikipedia names them, e.g. Heathrow_Logo.svg), else downloaded from
// Wikimedia Commons (the airport's logo on Wikidata) as a fallback.
import { statSync } from 'node:fs'
import { airports } from './data.ts'
import { customFile, ensureMedia, mediaFile, mediaIndex, ownByName, setAirportNames } from './media.ts'

/** Tell media.ts which airports to recognise in file names; returns ICAO -> name. */
function names(): Record<string, string> {
  const list = airports()
  const n = Object.fromEntries(list.map((a) => [a.icao, a.name]))
  setAirportNames(
    n,
    Object.fromEntries(list.map((a) => [a.icao, [a.iata, ...(a.aliases ?? [])]])),
    Object.fromEntries(list.map((a) => [a.icao, a.iata])),
  )
  return n
}

let lastTry = 0
/** Download logos we don't have (background; at most every 10 minutes). */
export function fetchMissingAirportLogos() {
  if (Date.now() - lastTry < 10 * 60_000) return Promise.resolve()
  lastTry = Date.now()
  return ensureMedia('airport-logos', names())
}

/** IATA code -> logo link (+ credit for downloaded ones), for every hub airport that has one. */
export function airportLogoList(): Record<string, { logo: string; credit?: string }> {
  void fetchMissingAirportLogos()
  names()
  const out: Record<string, { logo: string; credit?: string }> = {}
  for (const a of airports()) {
    const file = mediaFile('airport-logos', a.icao)
    if (!file) continue
    const st = statSync(file)
    const logo = `/api/media/airport-logos/${a.icao}?v=${Math.round(st.mtimeMs).toString(36)}${st.size.toString(36)}`
    const e = mediaIndex('airport-logos')[a.icao]
    out[a.iata] = { logo, credit: !customFile('airport-logos', a.icao) && e?.file ? `${e.author ?? 'Wikimedia Commons contributor'}${e.license ? `, ${e.license}` : ''} (Wikimedia Commons)` : undefined }
  }
  return out
}

/** Which of your own airport logos were matched to an airport. */
export function reportOwnAirportLogos() {
  names()
  for (const r of ownByName('airport-logos').report) console.log(`[airport-logos] ${r.file} -> ${r.code ? `${r.code} (${r.note})` : `not used: ${r.note}`}`)
}
