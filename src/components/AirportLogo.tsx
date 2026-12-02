// Airport logos from /api/airport-logos (your files in airport-logos/, else Wikipedia).
import { useEffect, useState } from 'react'
import { useTrimmed } from '../lib/trimLogo.ts'
import { TowerIcon } from './Icons.tsx'

type Info = { logo: string; credit?: string }
let cache: Record<string, Info> | null = null
let pending: Promise<Record<string, Info>> | null = null
const load = () =>
  (pending ??= fetch('/api/airport-logos')
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}))
    .then((d: Record<string, Info>) => (cache = d)))

/** An airport's logo (trimmed of empty margins), or a faint control-tower icon if it has none. */
export function AirportLogo({ iata, name, className = '' }: { iata: string; name: string; className?: string }) {
  const [logos, setLogos] = useState(cache)
  const [broken, setBroken] = useState(false)
  useEffect(() => {
    if (!logos) void load().then(setLogos)
  }, [logos])
  const info = logos?.[iata]
  const trimmed = useTrimmed(info?.logo)
  if (!info || broken) return <span className={`airport-logo airport-logo-none ${className}`} aria-hidden="true"><TowerIcon /></span>
  return (
    <img
      className={`airport-logo${trimmed ? ' is-ready' : ''} ${className}`}
      src={trimmed ?? info.logo}
      alt={`${name} logo`}
      title={info.credit ? `Logo: ${info.credit}` : undefined}
      onError={() => setBroken(true)}
    />
  )
}
