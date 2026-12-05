# Goose Tracker

Fleet tracking for the world's major airlines: browse by airline, aircraft type or registration.
React + Vite frontend, a small Node API server, data in plain JSON files.

## Run it on your computer

Needs [Node.js](https://nodejs.org) 22 or newer and git.

**The `goose` command (recommended).** One time per computer, after cloning,
double-click `setup-windows.bat` (Windows) or `setup-mac.command` (Mac). Then, in any
new Command Prompt / Terminal window:

```bash
goose start     # starts in the background, then open http://localhost:5174
goose stop      # stops it
goose status
goose update    # pull the latest changes from GitHub right now
goose sync      # sync with GitHub right now (goose start already does this every 30 s)
goose data      # download real aircraft registrations (OpenSky aircraft database)
goose logos     # download airline logos now; lists airlines that still have none
```

While running it also syncs with GitHub every 30 seconds: new changes appear in the page by
themselves, and logos/pictures you add on this computer are uploaded (once they've stopped
changing), so your other computers get them too.
If you move the folder, run setup again. `node scripts/goose.mjs remove` uninstalls the
command. Logs: `logs/autorun.log`.

Goose Tracker uses ports **5174** (site) and **8788** (API), so it can run at the same
time as Yún Traffic (5173 / 8787).

**By hand:**

```bash
npm install
npm run dev        # API on :8788 + Vite on :5174 (open http://localhost:5174)
```

Production:

```bash
npm run build
npm start          # serves the built site and the API on :8788 (PORT to change)
```

## Pages

| URL | What |
|---|---|
| `/` | Slideshow, search, largest fleets, aircraft types |
| `/airlines` | All airlines, filter by region, sort |
| `/airlines/DAL` | One airline: fleet composition, fleet by type, registrations |
| `/types`, `/types/a350-900` | Aircraft types, specs and operators |
| `/airports`, `/airports/LAX` | Every airline hub: local time, world rank, which airlines are based there |
| `/countries`, `/countries/JP` | Countries: airlines, hub airports and aircraft types per country |
| `/search?q=…` | Airlines, types and registrations |
| `/aircraft/N801NW` | One airframe (after `goose data`) |

## API

`/api/stats`, `/api/airlines`, `/api/airlines/:icao`, `/api/types`, `/api/types/:id`,
`/api/aircraft/:reg`, `/api/airports`, `/api/airports/:iata`, `/api/countries`, `/api/countries/:iso`, `/api/airport-photo/:icao`,
`/api/logos`, `/api/images`, `/api/search?q=`, `/api/health`. Shapes are in `shared/types.ts`.

## Project layout

```
data/            airlines.json, types.json (see data/README.md); generated/ from `goose data`
server/          API server (index.ts) and data loading (data.ts); reloads data files when they change
shared/          types used by both server and site
src/             the site: pages/, components/, config/slides.ts (homepage slideshow)
public/brand/    logos and app icon      public/fleet/  aircraft photos, named by ICAO code
scripts/         goose.mjs (the `goose` command), import-opensky.mjs
```

**Aircraft pictures** live in three separate folders, so changing one never affects the others.
Name files after the aircraft: ICAO type code (`A35K.webp`) or type id (`777-300ER.png`); .webp/.jpg/.png.
- `public/fleet/`: the homepage "Who flies what" tiles. Which tiles appear: `src/config/tiles.ts`.
- `public/slideshow/`: the homepage slideshow. Which slides: `src/config/slides.ts`.
- `aircraft-images/`: one picture per type for the Aircraft types page.

**Airline logos:** downloaded from Wikipedia (Wikimedia Commons, found through Wikidata by
ICAO code) in the background and kept in `.cache/media/` on your computer, same as Yún Traffic.
Missing one? Put it in `logos/` named by the airline's ICAO code (`logos/VOI.png`) or by its
Wikipedia file name. See `logos/README.md`. Your own logos are uploaded to GitHub with the project; downloaded ones stay in `.cache/`.

**Country flags:** `public/flags/<code>.svg` (all countries, from [flag-icons](https://github.com/lipis/flag-icons),
MIT). Airlines say which flag to use with `countryCode` in `data/airlines.json`; airports use their country.

**Airport logos:** your own files in `airport-logos/`, named by IATA or ICAO code (`LAX.svg`,
`KLAX.svg`) or by Wikipedia file name (`Heathrow_Logo.svg`); Wikipedia's logo is the fallback.
See `airport-logos/README.md`.

**Manufacturer logos:** `manufacturer-logos/Airbus.svg`, `Boeing.png`… (named after the maker; shown on
each aircraft type page). See `manufacturer-logos/README.md`.

**Airport photos:** downloaded from Wikimedia Commons the same way (an airport's main image on
Wikidata). Your own photo wins: `custom-media/airport-photos/<ICAO>.jpg`, e.g. `KLAX.jpg`.

**Slideshow:** `src/config/slides.ts` lists the slides by ICAO code (`A35K`, `B3XM`, `A21N`);
each uses that code's picture from `public/slideshow/`.

## Data

Fleet counts in `data/airlines.json` are **sample data**: rounded approximations to build the
UI with, marked "Sample data" on the site. Individual aircraft come from the
[OpenSky Network](https://opensky-network.org) aircraft database via `goose data`. See `data/README.md`.

Aircraft photos © their manufacturers (Airbus, Boeing); replace them before publishing the site.
