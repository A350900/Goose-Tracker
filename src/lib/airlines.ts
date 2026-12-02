import type { AirlineSummary } from '../../shared/types.ts'
import { useApi } from './api.ts'

/** All airlines by ICAO code (for logos and names next to airports). */
export function useAirlineIndex(): Record<string, AirlineSummary> {
  const { data } = useApi<AirlineSummary[]>('/api/airlines')
  return Object.fromEntries((data ?? []).map((a) => [a.icao, a]))
}
