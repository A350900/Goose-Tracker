import { useEffect, useState } from 'react'

export type Theme = 'dark' | 'light'
const KEY = 'goose-theme'

/** Current theme (dark unless the visitor picked light), saved in this browser. */
export function useTheme(): [Theme, (t: Theme) => void] {
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'))
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#2a1840' : '#170e23')
    try {
      localStorage.setItem(KEY, theme)
    } catch {
      /* private mode: just don't remember */
    }
  }, [theme])
  return [theme, setTheme]
}
