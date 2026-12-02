// Airline logos: Wikipedia / Wikimedia Commons (downloaded on this computer by
// media.ts), or your own file in logos/ named by ICAO code (logos/VOI.png).
import { statSync } from 'node:fs'
import { customFile, ensureMedia, logosByName, mediaFile, mediaIndex, setAirlineNames, type MediaKind } from './media.ts'
import { airlines } from './data.ts'

export interface LogoInfo {
  /** full logo (symbol + name) */
  logo?: string
  /** square emblem */
  icon?: string
  /** credit for downloaded logos, e.g. "Jane Doe, CC BY-SA 4.0 (Wikimedia Commons)" */
  credit?: string
}

/** ICAO code -> airline name, for every airline on the site. */
function names(): Record<string, string> {
  const list = airlines()
  const n = Object.fromEntries(list.map((a) => [a.icao, a.name]))
  setAirlineNames(n, Object.fromEntries(list.filter((a) => a.aliases?.length).map((a) => [a.icao, a.aliases!])))
  return n
}

let lastTry = 0

/** Fetch any logos we don't have yet (background, slow and polite; at most every 10 minutes). */
export function fetchMissingLogos() {
  if (Date.now() - lastTry < 10 * 60_000) return Promise.resolve()
  lastTry = Date.now()
  const n = names()
  return ensureMedia('airline-logos', n).then(() => ensureMedia('airline-icons', n))
}

/** Links to every airline's logo and icon that exists on this computer. */
export function logoList(): Record<string, LogoInfo> {
  void fetchMissingLogos()
  const out: Record<string, LogoInfo> = {}
  for (const code of Object.keys(names())) {
    // ?v= changes when the file does (e.g. a new logo in logos/), so browsers never show a stale copy
    const link = (kind: MediaKind) => {
      const file = mediaFile(kind, code)
      if (!file) return undefined
      const st = statSync(file)
      return `/api/media/${kind}/${code}?v=${Math.round(st.mtimeMs).toString(36)}${st.size.toString(36)}`
    }
    const logo = link('airline-logos')
    const icon = link('airline-icons')
    if (!logo && !icon) continue
    const e = mediaIndex('airline-logos')[code]
    const credit = !customFile('airline-logos', code) && e?.file ? `${e.author ?? 'Wikimedia Commons contributor'}${e.license ? `, ${e.license}` : ''} (Wikimedia Commons)` : undefined
    out[code] = { logo, icon, credit }
  }
  return out
}

/** Which of your own logos (logos/ folder) were matched to an airline. */
export function reportOwnLogos() {
  names()
  for (const r of logosByName().report) console.log(`[logos] ${r.file} -> ${r.code ? `${r.code} (${r.note})` : `not used: ${r.note}`}`)
}
