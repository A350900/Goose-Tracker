# Homepage tile pictures

Pictures for the homepage "Who flies what" tiles, and nothing else. Which tiles appear is set in
`src/config/tiles.ts`, so adding or removing pictures here never changes the tiles themselves; a tile
without a picture shows a plain background.

- **Name each file after the aircraft**: its ICAO type code (`A359.webp`, `B789.jpg`), or its type id
  when two types share a code (`A321XLR.png` is used for the A321XLR tile, `A21N.png` for the A321neo).
- `.webp`, `.jpg`, `.png` and `.avif` all work. If two files have the same name, `.webp` wins, then `.jpg`, `.png`.
- Replace a file to change a tile's picture; it shows up without a restart.

The slideshow has its own folder (`public/slideshow/`), and the Aircraft types page uses `aircraft-images/`.
