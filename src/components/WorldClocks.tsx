// World clocks for the top bar (same as Yún Traffic). Zones: src/config/clocks.ts.
import { useEffect, useMemo, useState } from 'react'
import { CLOCKS } from '../config/clocks.ts'

/** Ticks on each new minute. */
function useMinuteClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    let timer = 0
    const tick = () => {
      const d = new Date()
      setNow(d)
      timer = window.setTimeout(tick, 60_000 - (d.getSeconds() * 1000 + d.getMilliseconds()) + 50)
    }
    timer = window.setTimeout(tick, 60_000 - (now.getSeconds() * 1000 + now.getMilliseconds()) + 50)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return now
}

/** Calendar day number in a zone, for showing "+1" / "−1" against UTC. */
const dayIn = (fmt: Intl.DateTimeFormat, d: Date) => {
  const p = Object.fromEntries(fmt.formatToParts(d).map((x) => [x.type, x.value]))
  return Date.UTC(+p.year, +p.month - 1, +p.day) / 86_400_000
}

export function WorldClocks() {
  const now = useMinuteClock()
  const formatters = useMemo(
    () =>
      CLOCKS.map((c) => ({
        ...c,
        time: new Intl.DateTimeFormat('en-GB', { timeZone: c.timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
        date: new Intl.DateTimeFormat('en-US', { timeZone: c.timeZone, year: 'numeric', month: 'numeric', day: 'numeric' }),
      })),
    [],
  )
  const utcDate = useMemo(() => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' }), [])
  const utcDay = dayIn(utcDate, now)

  return (
    <div className="clocks">
      <div className="clock clock-utc" title="Coordinated Universal Time">
        <span className="clock-label">UTC</span>
        <span className="clock-time">{now.toISOString().slice(11, 16)}</span>
      </div>
      {formatters.map((c) => {
        const diff = dayIn(c.date, now) - utcDay
        return (
          <div className="clock" key={c.label} title={c.name}>
            <span className="clock-label">{c.label}</span>
            <span className="clock-time">
              {c.time.format(now)}
              {diff !== 0 && <sup>{diff > 0 ? `+${diff}` : `−${-diff}`}</sup>}
            </span>
          </div>
        )
      })}
    </div>
  )
}
