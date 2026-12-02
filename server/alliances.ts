// Alliance logos: any folder in public/ with "alliance" in its name (e.g.
// public/alliances/), with one file per alliance whose name mentions it:
// star-alliance.svg, Oneworld_logo.png, SkyTeam.webp… Re-checked every few seconds.
import { readdirSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'

const PUBLIC = join(import.meta.dirname, '..', 'public')
const EXTS = ['.svg', '.png', '.webp', '.jpg', '.jpeg', '.avif', '.gif']
/** alliance name as in airlines.json -> words to look for in file names */
const ALLIANCES: Record<string, RegExp> = {
  'Star Alliance': /star/i,
  oneworld: /one[\s_-]*world/i,
  SkyTeam: /sky[\s_-]*team/i,
}

let cache: Record<string, string> = {}
let checkedAt = 0

/** Alliance name -> URL of its logo, e.g. { SkyTeam: '/alliances/skyteam.svg' } */
export function allianceLogos(): Record<string, string> {
  if (Date.now() - checkedAt < 3000) return cache
  checkedAt = Date.now()
  const out: Record<string, string> = {}
  let folders: string[] = []
  try {
    folders = readdirSync(PUBLIC).filter((d) => /allian/i.test(d) && statSync(join(PUBLIC, d)).isDirectory())
  } catch {
    /* no public folder */
  }
  for (const dir of folders) {
    for (const file of readdirSync(join(PUBLIC, dir))) {
      if (!EXTS.includes(extname(file).toLowerCase())) continue
      for (const [name, re] of Object.entries(ALLIANCES)) {
        if (!out[name] && re.test(file)) {
          const v = Math.round(statSync(join(PUBLIC, dir, file)).mtimeMs).toString(36)
          out[name] = `/${encodeURIComponent(dir)}/${encodeURIComponent(file)}?v=${v}`
        }
      }
    }
  }
  if (JSON.stringify(out) !== JSON.stringify(cache)) console.log(`[alliances] logos: ${Object.keys(out).join(', ') || 'none found'}`)
  cache = out
  return out
}
