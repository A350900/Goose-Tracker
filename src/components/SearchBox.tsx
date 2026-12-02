import { useState } from 'react'
import { navigate } from '../lib/router.tsx'
import { Search } from './Icons.tsx'

export function SearchBox({ initial = '', size = 'large', placeholder }: { initial?: string; size?: 'large' | 'small'; placeholder?: string }) {
  const [q, setQ] = useState(initial)
  return (
    <form
      className={`search search-${size}`}
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`)
      }}
    >
      <Search />
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={placeholder ?? 'Search an airline, aircraft type or registration'}
        aria-label="Search"
      />
      <button type="submit">Search</button>
    </form>
  )
}
