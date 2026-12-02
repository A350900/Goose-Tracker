import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'

/**
 * A list that scrolls inside its box, with its own always-visible scrollbar
 * (systems that hide scrollbars until you scroll can't hide this one) and a
 * fade at the bottom while there's more to see. Drag the thumb or click the
 * track to scroll.
 */
export function ScrollList({ className, children }: { className: string; children: ReactNode }) {
  const list = useRef<HTMLOListElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const [thumb, setThumb] = useState({ top: 0, height: 0 })
  const [atEnd, setAtEnd] = useState(false)

  const update = useCallback(() => {
    const el = list.current
    const r = rail.current
    if (!el || !r) return
    const { scrollTop, scrollHeight, clientHeight } = el
    const track = r.clientHeight
    if (scrollHeight <= clientHeight + 1) {
      setThumb({ top: 0, height: 0 })
      setAtEnd(true)
      return
    }
    const height = Math.max(28, (track * clientHeight) / scrollHeight)
    setThumb({ top: (scrollTop / (scrollHeight - clientHeight)) * (track - height), height })
    setAtEnd(scrollTop + clientHeight >= scrollHeight - 2)
  }, [])

  useEffect(() => {
    const el = list.current
    if (!el) return
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    // rows arrive after the data loads
    const mo = new MutationObserver(update)
    mo.observe(el, { childList: true })
    return () => {
      ro.disconnect()
      mo.disconnect()
    }
  }, [update])

  // Dragging the thumb moves the list by the matching amount.
  const drag = useRef<{ y: number; scrollTop: number } | null>(null)
  const onThumbDown = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { y: e.clientY, scrollTop: list.current!.scrollTop }
  }
  const onThumbMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = list.current
    const r = rail.current
    if (!drag.current || !el || !r) return
    const ratio = (el.scrollHeight - el.clientHeight) / Math.max(1, r.clientHeight - thumb.height)
    el.scrollTop = drag.current.scrollTop + (e.clientY - drag.current.y) * ratio
  }
  const onThumbUp = () => {
    drag.current = null
  }
  // Clicking the track jumps a page towards the click.
  const onRailDown = (e: PointerEvent<HTMLDivElement>) => {
    const el = list.current
    if (!el) return
    const y = e.clientY - e.currentTarget.getBoundingClientRect().top
    el.scrollBy({ top: (y < thumb.top ? -1 : 1) * el.clientHeight * 0.8, behavior: 'smooth' })
  }

  return (
    <div className="scroll-list">
      <ol ref={list} className={className} onScroll={update}>
        {children}
      </ol>
      {thumb.height > 0 && (
        <>
          <div className="scroll-list-rail" ref={rail} onPointerDown={onRailDown} aria-hidden="true">
            <div
              className="scroll-list-thumb"
              style={{ top: thumb.top, height: thumb.height }}
              onPointerDown={onThumbDown}
              onPointerMove={onThumbMove}
              onPointerUp={onThumbUp}
              onPointerCancel={onThumbUp}
            />
          </div>
          <div className={`scroll-list-fade${atEnd ? ' is-hidden' : ''}`} aria-hidden="true" />
        </>
      )}
      {/* measures the track before the thumb is known */}
      {thumb.height === 0 && <div className="scroll-list-rail is-measuring" ref={rail} aria-hidden="true" />}
    </div>
  )
}
