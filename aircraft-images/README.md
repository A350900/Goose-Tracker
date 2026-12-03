# Aircraft type pictures

One picture per aircraft type, shown on the site's Aircraft types page.

- **Name each file after the aircraft**: its ICAO type code (`A359.jpg`, `B789.png`, `B38M.webp`), or
  its type id (`777-300ER.jpg`); a type-id file beats an ICAO-code file. Upper or lower case both work.
- **Formats**: WebP, JPG, PNG or AVIF. Wide landscape photos work best.
- Refresh the page after adding one (no restart needed).

Each type's code and id are on its page and in `data/types.json`.

Files you put here are uploaded to GitHub with the rest of the project (after `git add`, `git commit`, `git push`), so every computer running Goose Tracker gets them.

The homepage uses two other folders, so changing pictures here never affects it:
`public/fleet/` (the "Who flies what" tiles) and `public/slideshow/` (the slideshow).
