// Homepage slideshow. Images live in public/fleet/. Add a slide by dropping an
// image there and adding a line here. `href` is where the caption links to.

export interface Slide {
  src: string
  title: string
  href: string
  /** CSS object-position, to keep the aircraft in view on narrow screens */
  focus?: string
}

export const SLIDES: Slide[] = [
  { src: '/fleet/a350-sunset.webp', title: 'Airbus A350-1000', href: '/types/a350-1000', focus: '40% 50%' },
  { src: '/fleet/737max-mountains.webp', title: 'Boeing 737 MAX 10', href: '/types/737-max-10', focus: '40% 50%' },
  { src: '/fleet/a321xlr-dusk.webp', title: 'Airbus A321XLR', href: '/types/a321xlr', focus: '35% 50%' },
]

export const SLIDE_SECONDS = 6
