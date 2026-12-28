# Paddle Out

Picks where and when to surf along the California coast, from Crescent City to the border, plus northern Baja down to Ensenada, and which board to bring. Static web app, no build step.

- `engine.js`: spots, boards and scoring. Tune picks here.
- `app.js`: interface and data loading. Live buoys and wind are read directly from CDIP (Scripps) and NOAA in the browser. Forecasts load by area: home, favorites and the weekday range first, then the weekend range, then any area being viewed.
- `scripts/live.py`: backup copy of the live readings, run by GitHub Actions onto the `live` branch.
- Run locally: `python3 -m http.server`

Forecasts: [Open-Meteo](https://open-meteo.com/). Tides and live readings: NOAA. Map: OpenStreetMap, Leaflet. Estimates only; check conditions yourself.
