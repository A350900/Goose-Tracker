import './env.ts'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'
import { gzipSync } from 'node:zlib'
import * as data from './data.ts'
import { imageFile, images, type ImageSet } from './images.ts'
import { fetchMissingLogos, logoList, reportOwnLogos } from './logos.ts'
import { airportPhoto, fetchMissingAirportPhotos } from './airportPhotos.ts'
import { airportLogoList, fetchMissingAirportLogos, reportOwnAirportLogos } from './airportLogos.ts'
import { mediaFile, type MediaKind } from './media.ts'
import { allianceLogos } from './alliances.ts'
import { manufacturerFile, manufacturerLogos } from './manufacturers.ts'

const PORT = Number(process.env.PORT ?? 8788)
const DIST = join(import.meta.dirname, '..', 'dist')

function send(req: IncomingMessage, res: ServerResponse, status: number, body: unknown) {
  const json = Buffer.from(JSON.stringify(body))
  const headers: Record<string, string> = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
  if (json.length > 2048 && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '')) {
    headers['Content-Encoding'] = 'gzip'
    res.writeHead(status, headers).end(gzipSync(json, { level: 4 }))
  } else {
    res.writeHead(status, headers).end(json)
  }
}

const notFound = (req: IncomingMessage, res: ServerResponse) => send(req, res, 404, { error: 'not found' })

/** GET routes: [pattern, handler(match, url)] */
const ROUTES: [RegExp, (m: RegExpMatchArray, url: URL) => unknown][] = [
  [/^\/api\/health$/, () => data.health()],
  [/^\/api\/images\/(tiles|slideshow|types)$/, (m) => images(m[1] as ImageSet)],
  [/^\/api\/logos$/, () => logoList()],
  [/^\/api\/airport-logos$/, () => airportLogoList()],
  [/^\/api\/alliance-logos$/, () => allianceLogos()],
  [/^\/api\/manufacturer-logos$/, () => manufacturerLogos([...new Set(data.types().map((t) => t.maker))])],
  [/^\/api\/stats$/, () => data.stats()],
  [/^\/api\/airlines$/, () => data.airlines()],
  [/^\/api\/airlines\/([A-Za-z0-9]{2,3})$/, (m) => data.airline(m[1])],
  [/^\/api\/airports$/, () => data.airports()],
  [/^\/api\/countries$/, () => data.countries()],
  [/^\/api\/countries\/([A-Za-z]{2})$/, (m) => data.country(m[1])],
  [/^\/api\/airports\/([A-Za-z]{3,4})$/, (m) => data.airport(m[1])],
  [/^\/api\/airport-photo\/([A-Za-z]{4})$/, (m) => ({ photo: airportPhoto(m[1].toUpperCase()) })],
  [/^\/api\/types$/, () => data.types()],
  [/^\/api\/types\/([a-z0-9-]+)$/i, (m) => data.type(m[1])],
  [/^\/api\/aircraft\/([A-Za-z0-9-]+)$/, (m) => data.aircraftByReg(m[1])],
  [/^\/api\/search$/, (_m, url) => data.search(url.searchParams.get('q') ?? '')],
]

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.avif': 'image/avif', '.svg': 'image/svg+xml', '.json': 'application/json',
  '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2',
}
const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.json', '.svg', '.webmanifest'])
const gzipCache = new Map<string, Buffer>()

/** Serves the built frontend (`npm run build`) in production. */
function serveStatic(req: IncomingMessage, res: ServerResponse, pathname: string) {
  let file = normalize(join(DIST, decodeURIComponent(pathname)))
  if (!file.startsWith(DIST)) return res.writeHead(403).end()
  if (!existsSync(file) || statSync(file).isDirectory()) file = join(DIST, 'index.html')
  if (!existsSync(file)) return res.writeHead(404).end('Run `npm run build` first, or use `npm run dev`.')
  const ext = extname(file)
  const headers: Record<string, string> = {
    'Content-Type': MIME[ext] ?? 'application/octet-stream',
    'Cache-Control': file.startsWith(join(DIST, 'assets')) ? 'public, max-age=31536000, immutable' : 'no-cache',
    Vary: 'Accept-Encoding',
  }
  if (COMPRESSIBLE.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '')) {
    const key = `${file}|${statSync(file).mtimeMs}`
    let gz = gzipCache.get(key)
    if (!gz) gzipCache.set(key, (gz = gzipSync(readFileSync(file), { level: 6 })))
    return res.writeHead(200, { ...headers, 'Content-Encoding': 'gzip' }).end(gz)
  }
  res.writeHead(200, headers)
  createReadStream(file).pipe(res)
}

createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost')
  // Aircraft pictures come straight from their folders (public/fleet, public/slideshow,
  // aircraft-images), so ones added after `npm run build` still work.
  const picture = imageFile(url.pathname)
  if (picture) {
    res.writeHead(200, { 'Content-Type': picture.type, 'Cache-Control': url.searchParams.has('v') ? 'public, max-age=31536000, immutable' : 'no-cache' })
    return createReadStream(picture.file).pipe(res)
  }
  if (!url.pathname.startsWith('/api/')) return serveStatic(req, res, url.pathname)
  if (req.method !== 'GET') return send(req, res, 405, { error: 'GET only' })
  // Manufacturer logo files (manufacturer-logos/)
  const maker = url.pathname.match(/^\/api\/manufacturer-logo\/(.+)$/)
  if (maker) {
    const file = manufacturerFile(decodeURIComponent(maker[1]))
    if (!file) return send(req, res, 404, { error: 'no logo' })
    res.writeHead(200, { 'Content-Type': MIME[extname(file).toLowerCase()] ?? 'application/octet-stream', 'Cache-Control': url.searchParams.has('v') ? 'public, max-age=31536000, immutable' : 'no-cache' })
    return createReadStream(file).pipe(res)
  }
  // Airline logo files, served from this computer (downloaded, or yours in logos/)
  const media = url.pathname.match(/^\/api\/media\/(airline-logos|airline-icons|airport-photos|airport-logos)\/([A-Z0-9]{3,4})$/i)
  if (media) {
    const file = mediaFile(media[1] as MediaKind, media[2].toUpperCase())
    if (!file) return send(req, res, 404, { error: 'no logo' })
    const ext = file.split('.').pop()?.toLowerCase()
    // cached long only when asked for with ?v= (that changes with the file)
    const cache = url.searchParams.has('v') ? 'public, max-age=31536000, immutable' : 'no-cache'
    res.writeHead(200, { 'Content-Type': ext === 'png' ? 'image/png' : ext === 'svg' ? 'image/svg+xml' : ext === 'webp' ? 'image/webp' : ext === 'gif' ? 'image/gif' : 'image/jpeg', 'Cache-Control': cache })
    return createReadStream(file).pipe(res)
  }
  for (const [re, handler] of ROUTES) {
    const m = url.pathname.match(re)
    if (!m) continue
    try {
      const body = handler(m, url)
      return body == null ? notFound(req, res) : send(req, res, 200, body)
    } catch (err) {
      console.error(err)
      return send(req, res, 500, { error: (err as Error).message })
    }
  }
  notFound(req, res)
}).listen(PORT, () => {
  console.log(`[api] Goose Tracker API on http://localhost:${PORT}`)
  reportOwnLogos()
  reportOwnAirportLogos()
  // Download any missing airline logos in the background (Wikimedia asks for few requests).
  setTimeout(() => void fetchMissingLogos().then(() => fetchMissingAirportLogos()).then(() => fetchMissingAirportPhotos()), 5_000)
})
