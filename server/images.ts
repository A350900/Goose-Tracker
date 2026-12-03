// Aircraft pictures, in three separate folders so changing one never affects the others:
//
//   public/fleet/      the homepage "Who flies what" tiles     -> /fleet/<file>
//   public/slideshow/  the homepage slideshow                  -> /slideshow/<file>
//   aircraft-images/   one picture per aircraft type, shown on
//                      the Aircraft types page                 -> /api/aircraft-image/<file>
//
// Name each file after the aircraft: its ICAO type code (A35K.webp, B789.jpg) or, for a
// type that shares a code with another, its type id (777-300ER.png; the type id beats the
// ICAO code). .webp, .jpg, .jpeg, .png and .avif all work. Re-scanned at most every 2 seconds,
// so new or replaced pictures show up without a restart.
import { existsSync, readdirSync, statSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'

const ROOT = join(import.meta.dirname, '..')
export const IMAGE_SETS = {
  tiles: { dir: join(ROOT, 'public', 'fleet'), url: '/fleet/', label: 'public/fleet' },
  slideshow: { dir: join(ROOT, 'public', 'slideshow'), url: '/slideshow/', label: 'public/slideshow' },
  types: { dir: join(ROOT, 'aircraft-images'), url: '/api/aircraft-image/', label: 'aircraft-images' },
} as const
export type ImageSet = keyof typeof IMAGE_SETS

/** When two files have the same name, the earlier extension wins. */
const EXTS = ['.webp', '.jpg', '.jpeg', '.png', '.avif']
const MIME: Record<string, string> = { '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.avif': 'image/avif' }

const cache = new Map<ImageSet, { at: number; map: Record<string, string> }>()
const warned = new Set<string>()

/** Name (ICAO code or type id, upper case) -> picture URL, for one folder. */
export function images(set: ImageSet): Record<string, string> {
  const hit = cache.get(set)
  if (hit && Date.now() - hit.at < 2000) return hit.map
  const { dir, url, label } = IMAGE_SETS[set]
  const found: Record<string, { url: string; rank: number }> = {}
  if (existsSync(dir)) {
    for (const file of readdirSync(dir)) {
      const ext = extname(file).toLowerCase()
      const rank = EXTS.indexOf(ext)
      if (rank === -1) continue
      const name = file.slice(0, -ext.length).toUpperCase()
      if (!/^[A-Z0-9][A-Z0-9-]{1,15}$/.test(name)) {
        if (!warned.has(label + file)) console.warn(`[images] ${label}/${file}: name it after the aircraft (e.g. A35K${ext} or 777-300ER${ext}); ignored`)
        warned.add(label + file)
        continue
      }
      if (!found[name] || rank < found[name].rank) {
        found[name] = { url: `${url}${encodeURIComponent(file)}?v=${Math.round(statSync(join(dir, file)).mtimeMs).toString(36)}`, rank }
      }
    }
  }
  const map = Object.fromEntries(Object.entries(found).map(([k, v]) => [k, v.url]))
  if (JSON.stringify(map) !== JSON.stringify(hit?.map ?? {})) console.log(`[images] ${label}: ${Object.keys(map).sort().join(' ') || 'none'}`)
  cache.set(set, { at: Date.now(), map })
  return map
}

/** The picture for an aircraft type in a folder: by type id first, then ICAO code. */
export function imageFor(set: ImageSet, type: { id: string; icao: string }): string | undefined {
  const map = images(set)
  return map[type.id.toUpperCase()] ?? map[type.icao.toUpperCase()]
}

/** A file to serve for /fleet/…, /slideshow/… or /api/aircraft-image/…, or null. */
export function imageFile(pathname: string): { file: string; type: string } | null {
  for (const { dir, url } of Object.values(IMAGE_SETS)) {
    if (!pathname.startsWith(url)) continue
    const file = normalize(join(dir, decodeURIComponent(pathname.slice(url.length))))
    const type = MIME[extname(file).toLowerCase()]
    if (!file.startsWith(dir) || !type || !existsSync(file)) return null
    return { file, type }
  }
  return null
}
