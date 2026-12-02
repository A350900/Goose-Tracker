# Aircraft photos

Name each photo after the aircraft's **ICAO type code**, in capitals:

| File | Used for |
|---|---|
| `A35K.webp` | Airbus A350-1000 |
| `A359.webp` | Airbus A350-900 |
| `A21N.png`  | Airbus A321neo and A321XLR (they share a code) |
| `B3XM.jpg`  | Boeing 737 MAX 10 |

- `.webp`, `.jpg`, `.jpeg`, `.png` and `.avif` all work. If two files have the same code, `.webp` wins, then `.jpg`, `.png`.
- The code for each type is in `data/types.json` (`"icao"`), and on each type's page on the site.
- Drop a file in and it shows up by itself on the homepage cards and that type's page; no restart.
- Wide landscape photos work best (about 16:9, at least 1600 px wide).

The homepage slideshow picks its photos by code too: see `src/config/slides.ts`.
