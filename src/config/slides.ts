// Homepage slideshow. Images live in public/fleet/. Add a slide by dropping an
// image there and adding a line here. `href` is where the caption links to.

export interface Slide {
  src: string
  title: string
  caption: string
  href: string
  /** CSS object-position, to keep the aircraft in view on narrow screens */
  focus?: string
}

export const SLIDES: Slide[] = [
  { src: '/fleet/a350-sunset.webp', title: 'Airbus A350', caption: 'Above the clouds at sunset', href: '/types/a350-1000', focus: '40% 50%' },
  { src: '/fleet/787-climb.webp', title: 'Boeing 787 Dreamliner', caption: 'The composite long-hauler', href: '/types/787-9', focus: '70% 50%' },
  { src: '/fleet/a321xlr-dusk.webp', title: 'Airbus A321XLR', caption: 'Flying xtra long range', href: '/types/a321xlr', focus: '35% 50%' },
  { src: '/fleet/777-300er.webp', title: 'Boeing 777-300ER', caption: 'The long-haul workhorse', href: '/types/777-300er', focus: '45% 50%' },
  { src: '/fleet/737max-mountains.webp', title: 'Boeing 737 MAX', caption: 'Over the Southern Alps', href: '/types/737-max-8', focus: '40% 50%' },
  { src: '/fleet/a350-900-coast.webp', title: 'Airbus A350-900', caption: 'Island hopping, long-haul style', href: '/types/a350-900', focus: '65% 50%' },
  { src: '/fleet/a321xlr-blue.webp', title: 'Airbus A321XLR', caption: 'A single aisle that crosses oceans', href: '/types/a321xlr', focus: '60% 50%' },
  { src: '/fleet/737max-sunrise.webp', title: 'Boeing 737 MAX 8', caption: 'First light', href: '/types/737-max-8', focus: '60% 40%' },
]

export const SLIDE_SECONDS = 6
