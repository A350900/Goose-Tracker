#!/usr/bin/env node
// Builds data/generated/aircraft.json (individual airframes) from the OpenSky
// Network aircraft database, keeping only aircraft operated by the airlines in
// data/airlines.json.
//
//   node scripts/import-opensky.mjs                 download the newest database
//   node scripts/import-opensky.mjs --file db.csv   use a CSV you already have
//
// Data: OpenSky Network aircraft database (https://opensky-network.org), see their terms.

import { createReadStream, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { createInterface } from 'node:readline'
import { Readable } from 'node:stream'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'data', 'generated', 'aircraft.json')
const BUCKET = 'https://s3.opensky-network.org/data-samples'
const FALLBACK = 'https://opensky-network.org/datasets/metadata/aircraftDatabase.csv'

// Honour HTTPS_PROXY when one is set (corporate / sandboxed networks).
if (process.env.HTTPS_PROXY || process.env.https_proxy) {
  try {
    const { EnvHttpProxyAgent, setGlobalDispatcher } = await import('undici')
    setGlobalDispatcher(new EnvHttpProxyAgent())
  } catch { /* undici not installed: use direct connections */ }
}

const airlines = JSON.parse(readFileSync(join(ROOT, 'data', 'airlines.json'), 'utf8')).airlines
const wanted = new Set(airlines.map((a) => a.icao))

/** The newest "aircraft-database-complete-YYYY-MM.csv" in OpenSky's public bucket. */
async function newestUrl() {
  try {
    const res = await fetch(`${BUCKET}?list-type=2&prefix=metadata/`, { signal: AbortSignal.timeout(20_000) })
    const xml = await res.text()
    const keys = [...xml.matchAll(/<Key>(metadata\/aircraft-database-complete-\d{4}-\d{2}\.csv)<\/Key>/g)].map((m) => m[1]).sort()
    if (keys.length) return `${BUCKET}/${keys.at(-1)}`
  } catch (err) {
    console.log(`Could not list OpenSky's files (${err.message}); trying the classic file.`)
  }
  return FALLBACK
}

/** Splits one CSV line. OpenSky has used both ' and " as the quote character. */
function splitCsv(line, q) {
  const out = []
  let cur = ''
  let inQ = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (inQ) {
      if (c === q && line[i + 1] === q) { cur += q; i++ }
      else if (c === q) inQ = false
      else cur += c
    } else if (c === q && cur === '') inQ = true
    else if (c === ',') { out.push(cur); cur = '' }
    else cur += c
  }
  out.push(cur)
  return out
}

async function main() {
  const fileArg = process.argv.indexOf('--file')
  let input
  let source
  if (fileArg !== -1) {
    const file = process.argv[fileArg + 1]
    if (!file || !existsSync(file)) throw new Error(`File not found: ${file}`)
    input = createReadStream(file)
    source = file
  } else {
    source = await newestUrl()
    console.log(`Downloading ${source}`)
    console.log('(about 100 MB; this can take a few minutes)')
    const res = await fetch(source)
    if (!res.ok || !res.body) throw new Error(`Download failed: HTTP ${res.status}`)
    input = Readable.fromWeb(res.body)
  }

  const rl = createInterface({ input, crlfDelay: Infinity })
  let header = null
  let quote = '"'
  let rows = 0
  const aircraft = []
  for await (const line of rl) {
    if (!line.trim()) continue
    if (!header) {
      quote = line.trimStart()[0] === "'" ? "'" : '"'
      header = splitCsv(line, quote).map((h) => h.trim().toLowerCase())
      for (const need of ['icao24', 'registration', 'operatoricao']) {
        if (!header.includes(need)) throw new Error(`Unexpected file format: no "${need}" column. Columns: ${header.join(', ')}`)
      }
      continue
    }
    rows++
    if (rows % 100_000 === 0) process.stdout.write(`\r${rows.toLocaleString()} rows read, ${aircraft.length.toLocaleString()} kept`)
    const v = splitCsv(line, quote)
    const get = (k) => (v[header.indexOf(k)] ?? '').trim()
    const operator = get('operatoricao').toUpperCase()
    if (!wanted.has(operator)) continue
    const reg = get('registration').toUpperCase()
    if (!reg) continue
    const built = get('built') || get('firstflightdate') || null
    aircraft.push({
      reg,
      icao24: get('icao24').toLowerCase(),
      typecode: get('typecode').toUpperCase(),
      model: get('model'),
      serial: get('serialnumber'),
      built: built ? built.slice(0, 10) : null,
      operator,
    })
  }
  console.log(`\r${rows.toLocaleString()} rows read, ${aircraft.length.toLocaleString()} kept`)

  // Same registration twice (re-registered airframes): keep the newest-built entry.
  const byReg = new Map()
  for (const a of aircraft) {
    const old = byReg.get(a.reg)
    if (!old || (a.built ?? '') > (old.built ?? '')) byReg.set(a.reg, a)
  }
  const list = [...byReg.values()].sort((a, b) => a.operator.localeCompare(b.operator) || a.reg.localeCompare(b.reg))
  mkdirSync(dirname(OUT), { recursive: true })
  writeFileSync(OUT, JSON.stringify({ source, generated: new Date().toISOString(), aircraft: list }))
  const perAirline = Object.entries(Object.groupBy(list, (a) => a.operator)).map(([k, v]) => `${k} ${v.length}`)
  console.log(`Saved ${list.length.toLocaleString()} aircraft to data/generated/aircraft.json`)
  console.log(perAirline.join(' · '))
}

main().catch((err) => {
  console.error(`\nImport failed: ${err.message}`)
  process.exit(1)
})
