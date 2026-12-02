# Data

| File | What | Source |
|---|---|---|
| `airlines.json` | Airlines and their fleet **counts by type** | **Sample data**: rounded approximations to build the UI with. Not verified. |
| `types.json` | Aircraft type catalogue (seats, range, first flight) | Typical published figures, rounded |
| `airports-world.json` | Airports with an IATA code: `ICAO → [IATA, name, city, country, lat, lon, time zone]` | From Yún Traffic; trimmed from [mwgg/Airports](https://github.com/mwgg/Airports) (MIT License, © 2014 mwgg) |
| `airport-overrides.json` | Corrected names/cities for airports whose entry is outdated, and other names airports go by (for matching logo files) | Hand-written |
| `airport-ranks.json` | World's 100 busiest airports by passengers, IATA → rank | Approximate 2024 ranking (ACI World preliminary figures for the top 20), from Yún Traffic |
| `generated/aircraft.json` | Individual aircraft (registration, serial, type, built date, operator) | Made by `goose data` from the OpenSky Network aircraft database. Not committed. |

## Real per-aircraft data

```bash
goose data            # or: npm run data:import
```

downloads OpenSky's public aircraft database (~100 MB CSV), keeps only aircraft whose
operator is one of the airlines in `airlines.json`, and writes `data/generated/aircraft.json`.
The server reloads it by itself. Have a CSV already? `node scripts/import-opensky.mjs --file path/to/file.csv`.

OpenSky's operator fields are filled in by volunteers and are incomplete, so expect
some aircraft to be missing or listed under an old operator.

## Adding an airline

Add an entry to `airlines.json` (`icao` is the 3-letter ICAO code, `countryCode` the 2-letter country code for the flag, `fleet` maps a type `id`
from `types.json` to a count; `hubs` lists IATA airport codes, largest first). The page picks it
up on the next request. Every hub gets an airport page automatically (`airports-world.json` has
almost every airport with an IATA code).
