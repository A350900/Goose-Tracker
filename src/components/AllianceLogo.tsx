// An alliance's logo (public/<folder with "alliance" in its name>/), or its name if there's no logo.
import { useEffect, useState } from 'react'
import { useTrimmed } from '../lib/trimLogo.ts'

let cache: Record<string, string> | null = null
let pending: Promise<Record<string, string>> | null = null
const load = () =>
  (pending ??= fetch('/api/alliance-logos')
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}))
    .then((d: Record<string, string>) => (cache = d)))

/** `quiet`: show nothing (instead of the name) when there's no logo. */
export function AllianceLogo({ name, className = '', quiet = false }: { name: string; className?: string; quiet?: boolean }) {
  const [logos, setLogos] = useState(cache)
  const [broken, setBroken] = useState(false)
  useEffect(() => {
    if (!logos) void load().then(setLogos)
  }, [logos])
  const src = logos?.[name]
  const trimmed = useTrimmed(src)
  if (!src || broken) return quiet ? null : <span className={`alliance ${className}`}>{name}</span>
  return <img className={`alliance-logo${trimmed ? ' is-ready' : ''} ${className}`} src={trimmed ?? src} alt={name} title={name} onError={() => setBroken(true)} />
}
