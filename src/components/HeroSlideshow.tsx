import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { SLIDES, SLIDE_SECONDS } from '../config/slides.ts'
import { useApi } from '../lib/api.ts'
import { Link } from '../lib/router.tsx'
import { ChevronLeft, ChevronRight, Pause, Play } from './Icons.tsx'

/** Full-bleed crossfading slideshow; `children` is drawn on top (headline, search). */
export function HeroSlideshow({ children }: { children: ReactNode }) {
  // Photos come from public/fleet/<ICAO>.<ext>; the server tells us which exist.
  const images = useApi<Record<string, string>>('/api/images').data
  const slides = useMemo(
    () => (images ? SLIDES.filter((s) => images[s.icao.toUpperCase()]).map((s) => ({ ...s, src: images[s.icao.toUpperCase()] })) : []),
    [images],
  )
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [hovered, setHovered] = useState(false)
  const n = slides.length
  const go = useCallback((i: number) => n && setIndex(((i % n) + n) % n), [n])

  // Advance on a timer; restarts whenever the slide changes so manual jumps get a full interval.
  useEffect(() => {
    if (paused || hovered || n < 2) return
    const t = setTimeout(() => go(index + 1), SLIDE_SECONDS * 1000)
    return () => clearTimeout(t)
  }, [index, paused, hovered, go, n])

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
      <div className="hero-slides" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
        {slides.map((s, i) => (
          <img
            key={`${s.icao}-${i}`}
            src={s.src}
            alt=""
            className={`hero-slide${i === index ? ' is-active' : ''}${paused ? ' is-still' : ''}`}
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
              <div className="hero-dots" role="tablist" aria-label="Choose slide">
                {slides.map((s, i) => (
                  <button
                    key={`${s.icao}-${i}`}
                    role="tab"
                    aria-selected={i === index}
                    aria-label={`${s.title} (${i + 1} of ${n})`}
                    className={i === index ? 'is-active' : ''}
                    onClick={() => go(i)}
                  >
                    <i style={i === index && !paused && !hovered ? { animationDuration: `${SLIDE_SECONDS}s` } : undefined} />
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
