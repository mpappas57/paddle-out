# Paddle Out

Picks where and when to surf from Morro Bay to Ensenada, and which board to bring. Static web app, no build step.

- `engine.js`: spots, boards and scoring. Tune picks here.
- `scripts/live.py`: collects NOAA buoy and wind readings, run by GitHub Actions onto the `live` branch.
- Run locally: `python3 scripts/live.py && python3 -m http.server`

Forecasts: [Open-Meteo](https://open-meteo.com/). Tides and live readings: NOAA. Map: OpenStreetMap, Leaflet. Estimates only; check conditions yourself.
