// Download every missing airline logo now (instead of waiting for the server
// to do it in the background) and list airlines that still have none:
//   npm run logos      (or: goose logos)
if (process.env.HTTPS_PROXY || process.env.https_proxy) {
  try {
    const { EnvHttpProxyAgent, setGlobalDispatcher } = await import('undici')
    setGlobalDispatcher(new EnvHttpProxyAgent())
  } catch { /* undici not installed: direct connections */ }
}
const { airlines } = await import('../server/data.ts')
const { fetchMissingLogos, reportOwnLogos } = await import('../server/logos.ts')
const { mediaFile, mediaIndex } = await import('../server/media.ts')

reportOwnLogos()
await fetchMissingLogos()
const all = airlines()
const missing = all.filter((a) => !mediaFile('airline-logos', a.icao) && !mediaFile('airline-icons', a.icao))
console.log(`\nairline logos: ${all.length - missing.length} of ${all.length}`)
if (missing.length) {
  console.log(`\nNo logo yet (the site shows the airline's code instead) — ${missing.length}:`)
  const idx = mediaIndex('airline-logos')
  for (const a of missing) console.log(`  ${a.icao}  ${a.name}: ${idx[a.icao]?.reason ?? 'not looked up yet (try again later)'}`)
  console.log('\nTo add one yourself, save it in the logos folder named by the code above, e.g. logos/VOI.png (.png/.svg/.jpg/.webp)')
}
