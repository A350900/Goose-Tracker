// A manufacturer's logo (manufacturer-logos/ folder), or its name in a badge if there's none.
import { useEffect, useState } from 'react'
import { useTrimmed } from '../lib/trimLogo.ts'

let cache: Record<string, string> | null = null
let pending: Promise<Record<string, string>> | null = null
const load = () =>
  (pending ??= fetch('/api/manufacturer-logos')
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}))
    .then((d: Record<string, string>) => (cache = d)))

export function ManufacturerLogo({ maker, className = '' }: { maker: string; className?: string }) {
  const [logos, setLogos] = useState(cache)
  const [broken, setBroken] = useState(false)
  useEffect(() => {
    if (!logos) void load().then(setLogos)
  }, [logos])
  const src = logos?.[maker]
  const trimmed = useTrimmed(src)
  if (!src || broken) return <span className={`maker-badge ${className}`}>{maker}</span>
  return <img className={`maker-logo${trimmed ? ' is-ready' : ''} ${className}`} src={trimmed ?? src} alt={`${maker} logo`} title={maker} onError={() => setBroken(true)} />
}
