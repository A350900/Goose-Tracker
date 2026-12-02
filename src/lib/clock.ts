import { useEffect, useState } from 'react'

/** The current time, updated on each new minute. */
export function useMinuteClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    let timer = 0
    const schedule = () => {
      const d = new Date()
      timer = window.setTimeout(tick, 60_000 - (d.getSeconds() * 1000 + d.getMilliseconds()) + 50)
    }
    const tick = () => {
      setNow(new Date())
      schedule()
    }
    schedule()
    return () => clearTimeout(timer)
  }, [])
  return now
}

const timeFmt = new Map<string, Intl.DateTimeFormat>()
/** "14:05" in a time zone. */
export function timeIn(tz: string, d: Date) {
  let f = timeFmt.get(tz)
  if (!f) timeFmt.set(tz, (f = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })))
  return f.format(d)
}

/** "UTC−5" / "UTC+5:30" for a time zone right now. */
export function utcOffset(tz: string, d: Date) {
  const name = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'shortOffset' }).formatToParts(d).find((p) => p.type === 'timeZoneName')?.value ?? ''
  return name.replace('GMT', 'UTC').replace('-', '−') || 'UTC'
}

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' })
/** "US" -> "United States" */
export const countryName = (iso: string) => {
  try {
    return regionNames.of(iso) ?? iso
  } catch {
    return iso
  }
}
