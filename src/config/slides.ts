// Homepage slideshow. Each slide shows the picture public/slideshow/<icao>.<ext>
// (e.g. A35K.webp), so to change a slide's photo just replace that file.
// To add a slide, add a line here with the aircraft's ICAO type code.
// Slides whose photo is missing are skipped.

export interface Slide {
  /** ICAO type code (or type id); also the picture's file name in public/slideshow/ */
  icao: string
  /** Name shown on the slide */
  title: string
  /** Page the name links to */
  href: string
  /** CSS object-position, to keep the aircraft in view when the window is narrow */
  focus?: string
}

export const SLIDES: Slide[] = [
  { icao: 'A35K', title: 'Airbus A350-1000', href: '/types/a350-1000', focus: '40% 50%' },
  { icao: 'B3XM', title: 'Boeing 737 MAX 10', href: '/types/737-max-10', focus: '40% 50%' },
  { icao: 'A21N', title: 'Airbus A321XLR', href: '/types/a321neo', focus: '35% 50%' },
]

export const SLIDE_SECONDS = 6
