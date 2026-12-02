// Manufacturer logos: your own files in manufacturer-logos/ at the top of the
// project, named after the maker: Airbus.svg, boeing.png, Embraer_logo.webp,
// COMAC.png… (any case; extra words like "logo" are fine). Re-checked every few seconds.
import { readdirSync, statSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'

export const MANUFACTURER_DIR = join(import.meta.dirname, '..', 'manufacturer-logos')
const EXTS = ['.svg', '.png', '.webp', '.jpg', '.jpeg', '.avif', '.gif']
/** Other names a maker's file might use. */
const ALIASES: Record<string, string[]> = {
  COMAC: ['commercial aircraft corporation of china'],
  ATR: ['avions de transport regional'],
  Bombardier: ['bombardier aerospace', 'mitsubishi crj', 'crj'],
}
const squash = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '')

let cache: Record<string, string> = {}
let checkedAt = 0

/** Maker -> URL of its logo, for the makers given (e.g. from data/types.json). */
export function manufacturerLogos(makers: string[]): Record<string, string> {
  if (Date.now() - checkedAt < 3000) return cache
  checkedAt = Date.now()
  let files: string[] = []
  try {
    files = readdirSync(MANUFACTURER_DIR).filter((f) => EXTS.includes(extname(f).toLowerCase()))
  } catch {
    /* no folder yet */
  }
  const out: Record<string, string> = {}
  // longer names first, so a file can't be claimed by a maker whose name is part of another's
  for (const maker of [...makers].sort((a, b) => b.length - a.length)) {
    const names = [maker, ...(ALIASES[maker] ?? [])].map(squash)
    const file = files.find((f) => names.some((n) => squash(f.slice(0, -extname(f).length)).includes(n)) && !Object.values(out).some((u) => u.includes(encodeURIComponent(f))))
    if (file) out[maker] = `/api/manufacturer-logo/${encodeURIComponent(file)}?v=${Math.round(statSync(join(MANUFACTURER_DIR, file)).mtimeMs).toString(36)}`
  }
  cache = out
  return out
}

/** Path of a file in manufacturer-logos/, or null if it isn't one. */
export function manufacturerFile(name: string): string | null {
  const file = normalize(join(MANUFACTURER_DIR, name))
  if (!file.startsWith(MANUFACTURER_DIR) || !EXTS.includes(extname(file).toLowerCase())) return null
  try {
    return statSync(file).isFile() ? file : null
  } catch {
    return null
  }
}
