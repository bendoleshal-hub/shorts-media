"""Wikimedia Commons helpers: search videos, fetch one by exact title with license check, contact sheets."""
import json, re, subprocess, sys, time, urllib.parse, os, html

UA = "WeeklyStatusShorts/1.0 (automated YouTube Shorts pipeline; github.com/bendoleshal-hub/shorts-media)"
API = "https://commons.wikimedia.org/w/api.php"
CACHE = os.environ.get("CLIP_CACHE", "/home/claude/clips")
# Allowed: public domain, CC0, CC BY, CC BY-SA. Never NC or ND.
OK = re.compile(r"^(public domain|pd\b.*|cc0.*|cc by(-sa)? [0-9.]+.*|cc by(-sa)?)$", re.I)

def api(params):
    q = API + "?" + urllib.parse.urlencode(params)
    for i in range(5):
        r = subprocess.run(["curl", "-s", "-A", UA, "-m", "40", q], capture_output=True, text=True)
        try: return json.loads(r.stdout)
        except Exception: time.sleep(3 + 3 * i)
    return {}

def _meta(p):
    vi = (p.get("videoinfo") or [{}])[0]; md = vi.get("extmetadata", {})
    lic = md.get("LicenseShortName", {}).get("value", "").strip()
    art = html.unescape(re.sub(r"\s+", " ", re.sub("<[^>]+>", "", md.get("Artist", {}).get("value", ""))).strip())
    return dict(title=p["title"], license=lic, artist=art[:90], ok=bool(OK.match(lic)),
                width=vi.get("width"), height=vi.get("height"), duration=float(vi.get("duration", 0) or 0),
                page=vi.get("descriptionurl"), url=vi.get("url"), derivatives=vi.get("derivatives", []))

def search(term, n=10):
    time.sleep(1.5)
    d = api({"action": "query", "generator": "search", "gsrsearch": f"filetype:video {term}", "gsrnamespace": 6, "gsrlimit": n,
             "prop": "videoinfo", "viprop": "url|extmetadata|size", "format": "json"})
    if "query" not in d and d.get("error"): time.sleep(10); d = api({"action": "query", "generator": "search", "gsrsearch": f"filetype:video {term}", "gsrnamespace": 6, "gsrlimit": n, "prop": "videoinfo", "viprop": "url|extmetadata|size", "format": "json"})
    out = [_meta(p) for p in sorted((d.get("query", {}).get("pages", {}) or {}).values(), key=lambda x: x.get("index", 99))]
    return out

def info(title):
    for i in range(6):
        time.sleep(1.5 + 8 * i)
        d = api({"action": "query", "titles": title, "prop": "videoinfo", "viprop": "url|extmetadata|size|derivatives", "format": "json"})
        pages = list(d.get("query", {}).get("pages", {}).values())
        if pages and "videoinfo" in pages[0]: return _meta(pages[0])
        if pages and "missing" in pages[0]: break
    raise SystemExit(f"Not found on Commons: {title}")

def fetch(title):
    """Download a <=1080p webm derivative of the file; returns (path, meta). Refuses non-free licenses."""
    os.makedirs(CACHE, exist_ok=True)
    m = info(title)
    if not m["ok"]: raise SystemExit(f"License not allowed ({m['license']}): {title}")
    key = re.sub(r"[^A-Za-z0-9]+", "_", title)[:80]
    path = os.path.join(CACHE, key + ".webm"); mp = path + ".json"
    if os.path.exists(path) and subprocess.run(["ffprobe", "-v", "error", path]).returncode == 0:
        return path, json.load(open(mp))
    ders = [x for x in m["derivatives"] if "webm" in x.get("type", "")]
    ders.sort(key=lambda x: (int(x.get("height", 0) or 0) <= 1080, int(x.get("height", 0) or 0)))
    url = ders[-1]["src"] if ders else m["url"]
    dh = int(ders[-1].get("height", 0) or 0) if ders else 0
    if m["url"].split("?")[0].endswith(".webm") and dh < (m["height"] or 0) <= 1440: url = m["url"]  # original is sharper
    urls = [url, m["url"]] if m["url"] != url else [url]
    for i in range(8):
        u = urls[i % len(urls)]
        subprocess.run(["curl", "-s", "-L", "-A", UA, "-m", "600", "-o", path, u])
        if subprocess.run(["ffprobe", "-v", "error", path], capture_output=True).returncode == 0: break
        time.sleep(min(90, 10 * (i + 1)))  # Wikimedia rate-limits bursts; back off
    else:
        raise SystemExit(f"Download failed: {title}")
    m.pop("derivatives", None); json.dump(m, open(mp, "w")); return path, m

def sheet(title, out, n=8):
    """Contact strip of n frames across the clip, labeled with seconds, to choose start times."""
    path, m = fetch(title)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], capture_output=True, text=True).stdout or 1)
    from PIL import Image, ImageDraw
    tiles = []
    for i in range(n):
        t = dur * (i + .5) / n
        f = f"/tmp/_sheet_{i}.jpg"
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", f"{t:.2f}", "-i", path, "-frames:v", "1", "-vf", "scale=320:-1", f])
        im = Image.open(f).convert("RGB"); ImageDraw.Draw(im).text((6, 6), f"{t:.1f}s", fill=(255, 255, 0)); tiles.append(im)
    W_ = sum(t.size[0] for t in tiles); H_ = max(t.size[1] for t in tiles)
    s = Image.new("RGB", (W_, H_)); x = 0
    for t in tiles: s.paste(t, (x, 0)); x += t.size[0]
    s.save(out, quality=80); return out, dur

if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "search":
        for m in search(" ".join(sys.argv[2:])):
            print(("OK " if m["ok"] else "NO ") + f"{m['title']} | {m['license']} | {m['artist'][:40]} | {m['width']}x{m['height']} | {m['duration']:.0f}s")
    elif cmd == "sheet":
        print(sheet(sys.argv[2], sys.argv[3]))
