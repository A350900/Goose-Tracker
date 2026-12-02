// Airport photos: Wikimedia Commons (an airport's main image on Wikidata, found
// by ICAO code), downloaded on this computer by media.ts; or your own file in
// custom-media/airport-photos/<ICAO>.jpg (e.g. KATL.jpg), which always wins.
import { statSync } from 'node:fs'
import { airports } from './data.ts'
import { customFile, ensureMedia, mediaFile, mediaIndex } from './media.ts'

let lastTry = 0

/** Fetch photos we don't have yet for every hub airport (background; at most every 10 minutes). */
export function fetchMissingAirportPhotos() {
  if (Date.now() - lastTry < 10 * 60_000) return Promise.resolve()
  lastTry = Date.now()
  return ensureMedia('airport-photos', Object.fromEntries(airports().map((a) => [a.icao, a.name])))
}

/** Link + credit for an airport's photo, or null if there is none yet. */
export function airportPhoto(icao: string): { url: string; credit?: string; link?: string } | null {
  void fetchMissingAirportPhotos()
  const file = mediaFile('airport-photos', icao)
  if (!file) return null
  const st = statSync(file)
  const url = `/api/media/airport-photos/${icao}?v=${Math.round(st.mtimeMs).toString(36)}${st.size.toString(36)}`
  if (customFile('airport-photos', icao)) return { url }
  const e = mediaIndex('airport-photos')[icao]
  return { url, credit: `${e?.author ?? 'Wikimedia Commons contributor'}${e?.license ? `, ${e.license}` : ''}`, link: e?.link }
}
