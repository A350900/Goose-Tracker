import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { SLIDES, SLIDE_SECONDS } from '../config/slides.ts'
import { useApi } from '../lib/api.ts'
import { Link } from '../lib/router.tsx'
import { ChevronLeft, ChevronRight, Pause, Play } from './Icons.tsx'

/** Full-bleed crossfading slideshow; `children` is drawn on top (headline, search). */
export function HeroSlideshow({ children }: { children: ReactNode }) {
  // Pictures come from public/slideshow/<ICAO>.<ext>; the server tells us which exist.
  const images = useApi<Record<string, string>>('/api/images/slideshow').data
  const slides = useMemo(
    () => (images ? SLIDES.filter((s) => images[s.icao.toUpperCase()]).map((s) => ({ ...s, src: images[s.icao.toUpperCase()] })) : []),
    [images],
  )
  // `leaving` is the slide fading out: it keeps its zoom going until the fade ends.
  // It changes in the same update as `index`, so that slide never loses its animation.
  const [{ index, leaving }, setPos] = useState<{ index: number; leaving: number | null }>({ index: 0, leaving: null })
  useEffect(() => {
    if (leaving === null) return
    const t = setTimeout(() => setPos((p) => ({ ...p, leaving: null })), 1300)
    return () => clearTimeout(t)
  }, [index, leaving])
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  // Paused automatically while the browser tab is in the background (timers there are
  // throttled, so the photo would otherwise sit still for a while after coming back).
  const [hidden, setHidden] = useState(() => document.hidden)
  useEffect(() => {
    const on = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', on)
    return () => document.removeEventListener('visibilitychange', on)
  }, [])
  const n = slides.length
  const go = useCallback(
    (i: number) => {
      if (!n) return
      const next = ((i % n) + n) % n
      setPos((p) => (p.index === next ? p : { index: next, leaving: p.index }))
    },
    [n],
  )

  // Advance on a timer. Pausing (the button, or the tab going to the background) freezes the
  // countdown; resuming continues where it stopped. A new slide gets a full interval.
  // The progress bar under the dots is a CSS animation paused/resumed the same way.
  const stopped = paused || hidden
  const remaining = useRef(SLIDE_SECONDS * 1000)
  useEffect(() => {
    remaining.current = SLIDE_SECONDS * 1000
  }, [index])
  useEffect(() => {
    if (stopped || n < 2) return
    const startedAt = performance.now()
    const t = setTimeout(() => go(index + 1), remaining.current)
    return () => {
      clearTimeout(t)
      remaining.current = Math.max(0, remaining.current - (performance.now() - startedAt))
    }
  }, [index, stopped, go, n])

  const slide = slides[index] as (typeof slides)[number] | undefined
  return (
    <section
      className="hero"
      aria-roledescription="carousel"
      aria-label="Featured aircraft"
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).tagName === 'INPUT') return
        if (e.key === 'ArrowLeft') go(index - 1)
        if (e.key === 'ArrowRight') go(index + 1)
      }}
    >
      <div className={`hero-slides${stopped ? ' is-paused' : ''}`}>
        {slides.map((s, i) => (
          <img
            key={`${s.icao}-${i}`}
            src={s.src}
            alt=""
            className={`hero-slide${i === index ? ' is-active' : i === leaving ? ' is-leaving' : ''}`}
            style={{ objectPosition: s.focus }}
            fetchPriority={i === 0 ? 'high' : 'low'}
            aria-hidden={i !== index}
          />
        ))}
      </div>
      <div className="hero-shade" />
      {/* One bottom row: headline + search on the left, slideshow controls on the right, sharing a bottom edge. */}
      <div className="hero-bottom container">
        <div className="hero-content">{children}</div>
        {/* Walking geese standing on the stats bar below, only in the gap between the
            search and the slideshow controls (this lane is exactly that gap). */}
        <div className="goose-lane" aria-hidden="true">
          <img className="goose-walker goose-d" src="/brand/goose-coral.png" alt="" width={103} height={120} />
          <img className="goose-walker goose-a" src="/brand/goose-coral.png" alt="" width={103} height={120} />
          <img className="goose-walker goose-b" src="/brand/goose-coral.png" alt="" width={103} height={120} />
          <img className="goose-walker goose-c" src="/brand/goose-coral.png" alt="" width={103} height={120} />
        </div>
        {slide && (
          <div className="hero-controls">
            <Link href={slide.href} className="hero-caption" aria-live="polite">
              <strong>{slide.title}</strong>
            </Link>
            <div className="hero-buttons">
              <div className={`hero-dots${stopped ? ' is-paused' : ''}`} role="tablist" aria-label="Choose slide" style={{ ['--slide-duration' as string]: `${SLIDE_SECONDS}s` }}>
                {slides.map((s, i) => (
                  <button
                    key={`${s.icao}-${i}`}
                    role="tab"
                    aria-selected={i === index}
                    aria-label={`${s.title} (${i + 1} of ${n})`}
                    className={i === index ? 'is-active' : ''}
                    onClick={() => go(i)}
                  >
                    <i />
                  </button>
                ))}
              </div>
              <button className="icon-btn" onClick={() => go(index - 1)} aria-label="Previous slide"><ChevronLeft /></button>
              <button className="icon-btn" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}>
                {paused ? <Play /> : <Pause />}
              </button>
              <button className="icon-btn" onClick={() => go(index + 1)} aria-label="Next slide"><ChevronRight /></button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
