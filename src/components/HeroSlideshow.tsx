import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { SLIDES, SLIDE_SECONDS } from '../config/slides.ts'
import { Link } from '../lib/router.tsx'
import { ChevronLeft, ChevronRight, Pause, Play } from './Icons.tsx'

/** Full-bleed crossfading slideshow; `children` is drawn on top (headline, search). */
export function HeroSlideshow({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [hovered, setHovered] = useState(false)
  const n = SLIDES.length
  const go = useCallback((i: number) => setIndex(((i % n) + n) % n), [n])

  // Advance on a timer; restarts whenever the slide changes so manual jumps get a full interval.
  useEffect(() => {
    if (paused || hovered) return
    const t = setTimeout(() => go(index + 1), SLIDE_SECONDS * 1000)
    return () => clearTimeout(t)
  }, [index, paused, hovered, go])

  const slide = SLIDES[index]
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
        {SLIDES.map((s, i) => (
          <img
            key={s.src}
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
        <div className="hero-controls">
          <Link href={slide.href} className="hero-caption" aria-live="polite">
            <strong>{slide.title}</strong>
          </Link>
          <div className="hero-buttons">
            <div className="hero-dots" role="tablist" aria-label="Choose slide">
              {SLIDES.map((s, i) => (
                <button
                  key={s.src}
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
      </div>
    </section>
  )
}
