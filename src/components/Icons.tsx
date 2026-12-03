const P = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export const ChevronLeft = () => <svg {...P}><path d="m15 18-6-6 6-6" /></svg>
export const ChevronRight = () => <svg {...P}><path d="m9 18 6-6-6-6" /></svg>
export const Pause = () => <svg {...P}><path d="M9 5v14M15 5v14" /></svg>
export const Play = () => <svg {...P}><path d="M7 4.5v15l12-7.5z" fill="currentColor" /></svg>
export const Search = () => <svg {...P}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
export const Arrow = () => <svg {...P}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
export const Menu = () => <svg {...P}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
/** Aircraft types: an airliner seen from above */
export const PlaneIcon = () => <svg {...P}><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" /></svg>
/** Airlines: an airliner's tail fin (where airlines paint their logo) */
export const TailIcon = () => (
  <svg {...P}>
    <path d="M1.5 13H8l8-9.5h3.5L20 12c1.6.6 2 2 1 3.2-2 2.4-5 3.8-9 3.8H1.5" />
    <circle cx="17" cy="8.5" r="1.3" fill="currentColor" stroke="none" />
  </svg>
)
/** Registrations: a tag */
export const TagIcon = () => <svg {...P}><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" /><circle cx="7.5" cy="7.5" r="1.5" /></svg>
/** Airports: a control tower */
export const TowerIcon = () => (
  <svg {...P}>
    <path d="M8 4h8l-1.5 5h-5z" />
    <path d="M7 9h10" />
    <path d="M10 9v11M14 9v11" />
    <path d="M6 20h12" />
  </svg>
)
export const SunIcon = () => (
  <svg {...P}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
)
export const MoonIcon = () => <svg {...P}><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" /></svg>
/** Countries: a globe */
export const GlobeIcon = () => (
  <svg {...P}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" />
  </svg>
)
