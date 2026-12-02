# Your airline logos

Goose Tracker downloads airline logos from Wikipedia (Wikimedia Commons) by itself.
For an airline it can't find a logo for, put one here.

- **Name the file after the airline's 3-letter ICAO code**: `VOI.png` (Volaris), `CES.svg`
  (China Eastern), `DAL.png` (Delta)… Upper or lower case both work.
- **Or keep the name Wikipedia gives it** when you download it: `Volaris_logo.svg`,
  `United_Airlines_Logo.svg`… Goose Tracker matches the name to the airline. If a name could
  mean two airlines, rename the file to the code. When the server starts it lists which
  airline each of your logos went to.
- **Formats**: PNG, SVG, JPG or WebP. A transparent PNG or an SVG looks best.
- Your file always wins over the downloaded one. Refresh the page after adding a logo
  (no restart needed).

Each airline's ICAO code is on its card on the Airlines page (the second, grey code).
`npm run logos` lists every airline that still has no logo, and why.

Files you put here stay on your computer: they aren't uploaded to GitHub.
