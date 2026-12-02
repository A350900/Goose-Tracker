import { useEffect, useState } from 'react'

export type Loadable<T> = { data: T | null; error: string | null; loading: boolean }

/** Fetches JSON from the API server; refetches when `path` changes. */
export function useApi<T>(path: string | null): Loadable<T> {
  const [state, setState] = useState<Loadable<T>>({ data: null, error: null, loading: !!path })
  useEffect(() => {
    if (!path) return
    const ctrl = new AbortController()
    setState((s) => ({ ...s, loading: true, error: null }))
    fetch(path, { signal: ctrl.signal })
      .then(async (r) => {
        if (r.status === 404) throw new Error('Not found')
        if (!r.ok) throw new Error(`The server answered ${r.status}`)
        return r.json() as Promise<T>
      })
      .then((data) => setState({ data, error: null, loading: false }))
      .catch((err: Error) => {
        if (err.name === 'AbortError') return
        const msg = err.message === 'Failed to fetch' ? 'Cannot reach the Goose Tracker server. Is it running?' : err.message
        setState({ data: null, error: msg, loading: false })
      })
    return () => ctrl.abort()
  }, [path])
  return state
}

export const fmt = (n: number) => n.toLocaleString('en-US')
