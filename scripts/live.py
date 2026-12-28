"""Collect the latest NOAA NDBC buoy and coastal wind readings into live.json."""
import datetime as dt, json, sys, urllib.request
STATIONS = "46225 46258 46232 46224 46277 46253 46221 46218 46215 46285 46268 46286 46236 46237 46214 46244 LJAC1 ICAC1 ANVC1 CECC1".split()
num = lambda x: None if x == "MM" else float(x)
out = {}
for sid in STATIONS:
    try:
        with urllib.request.urlopen(f"https://www.ndbc.noaa.gov/data/realtime2/{sid}.txt", timeout=30) as r:
            rows = [l.split() for l in r.read(20000).decode().splitlines()[2:30]]
        s = {}
        for c in rows:
            if len(c) < 12: continue
            t = dt.datetime(*map(int, c[:5]), tzinfo=dt.timezone.utc).isoformat()
            if "wave" not in s and num(c[8]) is not None:
                s["wave"] = {"t": t, "ft": round(num(c[8]) * 3.28084, 2), "s": num(c[9]), "dir": num(c[11])}
            if "wind" not in s and num(c[6]) is not None and num(c[5]) is not None:
                s["wind"] = {"t": t, "mph": round(num(c[6]) * 2.23694, 1), "dir": num(c[5])}
        out[sid] = s
    except Exception as e:
        print(f"{sid}: {e}", file=sys.stderr)
if not out: sys.exit("No stations could be read")
json.dump({"at": dt.datetime.now(dt.timezone.utc).isoformat(), "stations": out}, open("live.json", "w"))
print(json.dumps(out, indent=1))
