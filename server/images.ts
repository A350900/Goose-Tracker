// Aircraft photos: public/fleet/<ICAO>.<ext>, e.g. A35K.webp or A21N.png.
// Re-scanned at most every 2 seconds, so new or replaced photos show up without a restart.
import { existsSync, readdirSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'

export const FLEET_DIR = join(import.meta.dirname, '..', 'public', 'fleet')
/** When two files share a code, the earlier extension wins. */
const EXTS = ['.webp', '.jpg', '.jpeg', '.png', '.avif']

let cache: Record<string, string> = {}
let checkedAt = 0
const warned = new Set<string>()

/** ICAO type code (upper case) -> URL of its photo, e.g. { A35K: '/fleet/A35K.webp' } */
export function fleetImages(): Record<string, string> {
  if (Date.now() - checkedAt < 2000) return cache
  checkedAt = Date.now()
  if (!existsSync(FLEET_DIR)) return (cache = {})
  const found: Record<string, { url: string; rank: number }> = {}
  for (const file of readdirSync(FLEET_DIR)) {
    const ext = extname(file).toLowerCase()
    const rank = EXTS.indexOf(ext)
    if (rank === -1) continue
    const code = file.slice(0, -ext.length).toUpperCase()
    if (!/^[A-Z0-9]{2,4}$/.test(code)) {
      if (warned.has(file)) continue
      warned.add(file)
      console.warn(`[images] public/fleet/${file}: not an ICAO type code, ignored (expected e.g. A35K${ext})`)
      continue
    }
    if (!found[code] || rank < found[code].rank) found[code] = { url: `/fleet/${encodeURIComponent(file)}?v=${Math.round(statSync(join(FLEET_DIR, file)).mtimeMs)}`, rank }
  }
  const next = Object.fromEntries(Object.entries(found).map(([k, v]) => [k, v.url]))
  if (JSON.stringify(next) === JSON.stringify(cache)) return cache
  cache = next
  console.log(`[images] ${Object.keys(cache).length} aircraft photos: ${Object.keys(cache).sort().join(' ')}`)
  return cache
}
