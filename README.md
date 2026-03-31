# F1 Pulse

Static Formula 1 dashboard powered by the OpenF1 API.

## Pages

- `index.html`: overview page with live weekend summary, team chart, weather chart, and race-control headlines
- `race-centre.html`: running order, weather conditions, race-control feed, and weekend schedule
- `standings.html`: driver and constructor tables plus championship charts
- `drivers.html`: driver cards with headshots, points chart, and movement chart

## Data Source

The site fetches live data from `https://api.openf1.org/v1` in the browser:

- current session
- meeting details
- weekend sessions
- drivers
- driver championship standings
- constructor championship standings
- race control messages
- weather
- latest captured positions

If the API is unavailable, the app falls back to a bundled snapshot so the UI still renders.

## Local Image Cache

To cache current OpenF1 driver headshots and meeting visuals into `/data`, run:

```bash
python3 cache_openf1_images.py
```

This creates:

- `data/image-cache.json`
- `data/images/drivers/...`
- `data/images/meetings/...`

When the manifest exists, the frontend prefers those local files over external image URLs.

## Run Locally

For best results, run a local web server instead of opening the files directly:

```bash
python3 -m http.server 8000
```

Then open:

- `http://localhost:8000/index.html`
- `http://localhost:8000/race-centre.html`
- `http://localhost:8000/standings.html`
- `http://localhost:8000/drivers.html`
