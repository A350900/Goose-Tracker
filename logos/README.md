# Your airline logos

Goose Tracker downloads airline logos from Wikipedia (Wikimedia Commons) by itself.
For an airline it can't find a logo for, put one here.

- **Name the file after the airline's 3-letter ICAO code**: `VOI.png` (Volaris), `CES.svg`
  (China Eastern), `DAL.png` (Delta)… Upper or lower case both work.
- **Or keep the name Wikipedia gives it** when you download it: `United_Airlines_Logo.svg`,
  `American_Airlines_logo_2013.svg`, `ANA_logo.svg`… Goose Tracker matches the name to the
  airline (years and words like "logo", "new", "2013" are ignored; other names an airline
  goes by are its `aliases` in `data/airlines.json`). If a name could mean two airlines,
  rename the file to the code. When the server starts it lists which airline each of your
  logos went to.
- **Formats**: SVG (best: sharp at any size), PNG, JPG or WebP. Use a transparent background.
- Your file always wins over the downloaded one. Refresh the page after adding a logo
  (no restart needed).

Each airline's ICAO code is on its card on the Airlines page (the second, grey code).
`npm run logos` lists every airline that still has no logo, and why.

Files you put here are uploaded to GitHub with the rest of the project (after `git add`, `git commit`, `git push`), so every computer running Goose Tracker gets them.
