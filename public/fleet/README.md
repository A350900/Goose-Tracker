# Homepage tile pictures

Pictures for the homepage "Who flies what" tiles, and nothing else. Which tiles appear is set in
`src/config/tiles.ts`, so adding or removing pictures here never changes the tiles themselves; a tile
without a picture shows a plain background.

- **Name each file after the aircraft**: its ICAO type code (`A359.webp`, `B789.jpg`), or its type id
  when you'd rather (`777-300ER.png`); a type-id file beats an ICAO-code file.
- `.webp`, `.jpg`, `.png` and `.avif` all work. If two files have the same name, `.webp` wins, then `.jpg`, `.png`.
- Replace a file to change a tile's picture; it shows up without a restart.

The slideshow has its own folder (`public/slideshow/`), and the Aircraft types page uses `aircraft-images/`.
