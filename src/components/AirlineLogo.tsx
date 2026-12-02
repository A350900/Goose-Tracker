// Airline logos from /api/logos (Wikipedia, or your own files in logos/).
// Fetched once per page load and shared by every logo on the page.
import { useEffect, useState } from 'react'
import { trimLogo } from '../lib/trimLogo.ts'

type LogoInfo = { logo?: string; icon?: string; credit?: string }
let cache: Record<string, LogoInfo> | null = null
let pending: Promise<Record<string, LogoInfo>> | null = null

function loadLogos() {
  pending ??= fetch('/api/logos')
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}))
    .then((d: Record<string, LogoInfo>) => (cache = d))
  return pending
}

function useLogo(code: string): LogoInfo | undefined {
  const [logos, setLogos] = useState(cache)
  useEffect(() => {
    if (!logos) void loadLogos().then(setLogos)
  }, [logos])
  return logos?.[code]
}

/** The logo with its empty margins cropped off; null until that's ready. */
function useTrimmed(src: string | undefined): string | null {
  const [out, setOut] = useState<{ src: string; trimmed: string } | null>(null)
  useEffect(() => {
    if (!src) return
    let live = true
    void trimLogo(src).then((trimmed) => live && setOut({ src, trimmed }))
    return () => {
      live = false
    }
  }, [src])
  return src && out?.src === src ? out.trimmed : null
}

/**
 * `inline`: the full logo, small, in a fixed-width slot before a name in lists
 * (so names line up); a dot in the airline's colour if there is no logo.
 * `mark`: small square badge for lists (the airline's emblem, else its logo
 * squeezed in, else a dot in its colour).
 * `full`: the whole logo for cards and headers (else a badge with `badge`,
 * usually the IATA code, in the airline's colour; nothing if no `badge`).
 */
export function AirlineLogo({ code, name, color, variant = 'mark', badge, className = '' }: { code: string; name: string; color: string; variant?: 'inline' | 'mark' | 'full'; badge?: string; className?: string }) {
  const info = useLogo(code)
  const [broken, setBroken] = useState(false)
  const fullSrc = info?.logo ?? info?.icon
  const trimmed = useTrimmed(variant === 'mark' ? undefined : fullSrc)
  if (variant === 'inline') {
    return (
      <span className={`airline-inline ${className}`}>
        {fullSrc && !broken ? (
          <img src={trimmed ?? fullSrc} alt="" className={trimmed ? 'is-ready' : ''} onError={() => setBroken(true)} />
        ) : (
          <i className="dot" style={{ background: color }} />
        )}
      </span>
    )
  }
  if (variant === 'full') {
    if (!fullSrc || broken) return badge ? <span className={`airline-badge ${className}`} style={{ background: color }} title={`No logo yet for ${name}`}>{badge}</span> : null
    return (
      <img
        className={`airline-logo ${className}${trimmed ? ' is-ready' : ''}`}
        src={trimmed ?? fullSrc}
        alt={`${name} logo`}
        title={info?.credit ? `Logo: ${info.credit}` : undefined}
        onError={() => setBroken(true)}
      />
    )
  }
  const src = info?.icon ?? info?.logo
  if (!src || broken) return <i className={`dot ${className}`} style={{ background: color }} />
  return (
    <span className={`airline-mark ${className}`}>
      <img src={src} alt="" onError={() => setBroken(true)} />
    </span>
  )
}
