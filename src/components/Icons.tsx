const P = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export const ChevronLeft = () => <svg {...P}><path d="m15 18-6-6 6-6" /></svg>
export const ChevronRight = () => <svg {...P}><path d="m9 18 6-6-6-6" /></svg>
export const Pause = () => <svg {...P}><path d="M9 5v14M15 5v14" /></svg>
export const Play = () => <svg {...P}><path d="M7 4.5v15l12-7.5z" fill="currentColor" /></svg>
export const Search = () => <svg {...P}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
export const Arrow = () => <svg {...P}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
export const Menu = () => <svg {...P}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
