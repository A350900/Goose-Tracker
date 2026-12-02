# Slideshow pictures

Pictures for the homepage slideshow, and nothing else. The slides (order, titles, links) are listed in
`src/config/slides.ts`; each slide uses the picture named after its aircraft here.

- **Name each file after the aircraft**: ICAO type code (`A35K.webp`, `B3XM.jpg`) or type id (`777-300ER.png`).
- `.webp`, `.jpg`, `.png` and `.avif` all work. Wide landscape photos, at least 1920 px wide, look best.
- Replace a file to change a slide's picture; it shows up without a restart.

The tiles use `public/fleet/`, so changing pictures there never affects the slideshow.
