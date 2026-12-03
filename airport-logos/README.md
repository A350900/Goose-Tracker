# Your airport logos

Put airport logos here. They work like the airline logos in `logos/`.

- **Name each file after the airport's code**: the 3-letter IATA code (`LAX.svg`, `ATL.png`)
  or the 4-letter ICAO code (`KLAX.svg`). Upper or lower case both work.
- **Or keep the name Wikipedia gives it** when you download it: `Heathrow_Logo.svg`,
  `Hartsfield–Jackson_Atlanta_International_Airport_logo.svg`, `Mexico_City_International_Airport_logo.svg`…
  Goose Tracker matches the name to the airport (other names an airport goes by are in
  `data/airport-overrides.json`). If a name could mean two airports, rename the file to the code.
  When the server starts it lists which airport each of your logos went to.
- **Formats**: SVG (best), PNG, JPG or WebP. Use a transparent background.
- Your file always wins over a logo downloaded from Wikipedia. Refresh the page after adding one
  (no restart needed).

Every hub airport is listed on the site's Airports page, with its code.

Files you put here are uploaded to GitHub with the rest of the project (after `git add`, `git commit`, `git push`), so every computer running Goose Tracker gets them.
