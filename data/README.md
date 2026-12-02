# Data

| File | What | Source |
|---|---|---|
| `airlines.json` | Airlines and their fleet **counts by type** | **Sample data**: rounded approximations to build the UI with. Not verified. |
| `types.json` | Aircraft type catalogue (seats, range, first flight) | Typical published figures, rounded |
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

Add an entry to `airlines.json` (`icao` is the 3-letter ICAO code, `fleet` maps a type `id`
from `types.json` to a count). The page picks it up on the next request.
