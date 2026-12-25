# Paddle Out

Picks where and when to surf from Morro Bay to Ensenada, most densely from San Clemente to the border, and which board to bring. Static web app, no build step.

- `engine.js`: spots, boards and scoring. Tune picks here.
- `app.js`: interface and data loading. Live buoys and wind are read directly from CDIP (Scripps) and NOAA in the browser.
- `scripts/live.py`: backup copy of the live readings, run by GitHub Actions onto the `live` branch.
- Run locally: `python3 -m http.server`

Forecasts: [Open-Meteo](https://open-meteo.com/). Tides and live readings: NOAA. Map: OpenStreetMap, Leaflet. Estimates only; check conditions yourself.
