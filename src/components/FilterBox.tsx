import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Search } from './Icons.tsx'

export interface Suggestion {
  /** unique within the list */
  key: string
  /** group heading, e.g. "Countries" */
  group: string
  label: ReactNode
  /** extra text on the right, e.g. "12 airlines" */
  hint?: string
  onPick: () => void
}

/**
 * A text box that suggests options as you type, grouped, with keyboard
 * support (↑ ↓ to move, Enter to pick, Esc to close).
 */
export function FilterBox({ value, onChange, suggestions, placeholder, onEnter }: {
  value: string
  onChange: (v: string) => void
  suggestions: Suggestion[]
  placeholder: string
  /** Enter with no suggestion highlighted */
  onEnter?: () => void
}) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => setActive(-1), [value])
  // close when clicking elsewhere
  useEffect(() => {
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const show = open && value.trim().length > 0
  const pick = (s: Suggestion) => {
    s.onPick()
    setOpen(false)
  }
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
      setActive((i) => Math.min(suggestions.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(-1, i - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (show && active >= 0 && suggestions[active]) pick(suggestions[active])
      else {
        onEnter?.()
        setOpen(false)
      }
    } else if (e.key === 'Escape') setOpen(false)
  }

  let lastGroup = ''
  return (
    <div className="filter-box" ref={box}>
      <Search />
      <input
        type="search"
        value={value}
        placeholder={placeholder}
        onChange={(e) => {
          onChange(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKey}
        role="combobox"
        aria-expanded={show}
        aria-autocomplete="list"
        aria-controls="filter-box-list"
      />
      {show && (
        <ul className="filter-suggest" id="filter-box-list" role="listbox">
          {suggestions.length === 0 && <li className="filter-suggest-empty">No matches</li>}
          {suggestions.map((s, i) => {
            const heading = s.group !== lastGroup ? (lastGroup = s.group) : null
            return (
              <li key={s.key} role="presentation">
                {heading && <span className="filter-suggest-group">{heading}</span>}
                <button
                  type="button"
                  role="option"
                  aria-selected={i === active}
                  className={i === active ? 'is-active' : ''}
                  onMouseEnter={() => setActive(i)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pick(s)}
                >
                  <span className="filter-suggest-label">{s.label}</span>
                  {s.hint && <span className="filter-suggest-hint">{s.hint}</span>}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
