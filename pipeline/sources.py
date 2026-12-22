import os
"""Footage sources with license checks. A spec's `clip` field picks the source:

  "File:<name>.webm"         Wikimedia Commons (public domain, CC0, CC BY, CC BY-SA only)
  "nasa:<nasa_id>"           NASA Image and Video Library (images.nasa.gov) - generally public domain
  "ia:<identifier>/<file>"   Internet Archive item whose licenseurl is public domain / CC0 / CC BY / CC BY-SA

CLI:
  python3 sources.py search nasa  <terms>
  python3 sources.py search ia    <terms>
  python3 sources.py search commons <terms>
  python3 sources.py sheet "<clip>" out.jpg
"""
import json, os, re, subprocess, sys, time, urllib.parse
import commons

CACHE = commons.CACHE
UA = commons.UA

def _get_json(url, tries=4):
    for i in range(tries):
        r = subprocess.run(["curl", "-s", "-L", "-A", UA, "-m", "40", url], capture_output=True, text=True)
        try: return json.loads(r.stdout)
        except Exception: time.sleep(3 + 4 * i)
    return {}

def _download(urls, path):
    for i in range(6):
        u = urls[i % len(urls)]
        subprocess.run(["curl", "-s", "-L", "-A", UA, "-m", "900", "-o", path, u])
        if subprocess.run(["ffprobe", "-v", "error", path], capture_output=True).returncode == 0: return True
        time.sleep(min(60, 8 * (i + 1)))
    return False

MAX_BYTES = 400_000_000  # skip huge files (hour-long broadcasts)

def _size(url):
    r = subprocess.run(["curl", "-sIL", "-A", UA, "-m", "30", url], capture_output=True, text=True)
    ls = re.findall(r"(?im)^content-length:\s*(\d+)", r.stdout)
    return int(ls[-1]) if ls else 0

# ---------------- NASA ----------------
BAD_NASA = re.compile(r"copyright|©|courtesy of (?!nasa)|all rights reserved|used with permission", re.I)

def nasa_search(terms, n=10):
    d = _get_json("https://images-api.nasa.gov/search?" + urllib.parse.urlencode({"q": terms, "media_type": "video", "page_size": n}))
    out = []
    for it in d.get("collection", {}).get("items", [])[:n]:
        x = it["data"][0]; txt = " ".join(str(x.get(k, "")) for k in ("description", "secondary_creator", "photographer"))
        out.append(dict(clip="nasa:" + x["nasa_id"], title=x.get("title", ""), center=x.get("center", ""), date=x.get("date_created", "")[:10],
                        ok=not BAD_NASA.search(txt)))
    return out

def nasa_fetch(nid):
    key = re.sub(r"[^A-Za-z0-9]+", "_", "nasa_" + nid)[:90]; path = os.path.join(CACHE, key + ".mp4"); mp = path + ".json"
    if os.path.exists(path) and os.path.exists(mp): return path, json.load(open(mp))
    os.makedirs(CACHE, exist_ok=True)
    meta = _get_json(f"https://images-api.nasa.gov/search?nasa_id={urllib.parse.quote(nid)}")
    items = meta.get("collection", {}).get("items", [])
    if not items: raise SystemExit(f"NASA id not found: {nid}")
    x = items[0]["data"][0]
    txt = " ".join(str(x.get(k, "")) for k in ("description", "secondary_creator", "photographer"))
    if BAD_NASA.search(txt): raise SystemExit(f"NASA item mentions third-party rights, skip: {nid}")
    assets = [urllib.parse.quote(i["href"].replace("http://", "https://"), safe=":/~%") for i in _get_json(f"https://images-api.nasa.gov/asset/{urllib.parse.quote(nid)}").get("collection", {}).get("items", [])]
    order = ["~large.mp4", "~orig.mp4", "~medium.mp4", "~mobile.mp4", "~small.mp4"]
    urls = [a for o in order for a in assets if a.endswith(o)]
    urls = [u for u in urls if 0 < _size(u) <= MAX_BYTES]
    if not urls: raise SystemExit(f"No mp4 under {MAX_BYTES // 1_000_000} MB for NASA id {nid} (long broadcast? pick a shorter clip)")
    if not _download(urls[:2], path): raise SystemExit(f"Download failed: nasa:{nid}")
    m = dict(title=x.get("title", nid), artist=f"NASA ({x.get('center', '')})".replace(" ()", ""), license="Public domain",
             page=f"https://images.nasa.gov/details/{nid}", source="NASA Image and Video Library", ok=True)
    json.dump(m, open(mp, "w")); return path, m

# ---------------- Internet Archive ----------------
IA_OK = re.compile(r"creativecommons\.org/(publicdomain/(zero|mark)|licenses/by/|licenses/by-sa/)", re.I)

def ia_search(terms, n=10):
    lics = [f'licenseurl:"{p}creativecommons.org/{l}"' for p in ("http://", "https://") for l in
            ("publicdomain/mark/1.0/", "publicdomain/zero/1.0/", "licenses/by/3.0/", "licenses/by/4.0/", "licenses/by-sa/3.0/", "licenses/by-sa/4.0/")]
    q = f"({terms}) AND mediatype:movies AND (" + " OR ".join(lics) + ")"
    d = _get_json("https://archive.org/advancedsearch.php?" + urllib.parse.urlencode(
        {"q": q, "fl[]": ["identifier", "title", "licenseurl", "creator", "year"], "rows": n, "output": "json"}, doseq=True))
    return [dict(clip="ia:" + x["identifier"], title=str(x.get("title", ""))[:80], license=x.get("licenseurl", ""), creator=str(x.get("creator", ""))[:40],
                 ok=bool(IA_OK.search(str(x.get("licenseurl", ""))))) for x in d.get("response", {}).get("docs", [])]

def ia_fetch(spec):
    ident, _, fname = spec.partition("/")
    md = _get_json(f"https://archive.org/metadata/{urllib.parse.quote(ident)}")
    lic = md.get("metadata", {}).get("licenseurl", "")
    if not IA_OK.search(str(lic)): raise SystemExit(f"Internet Archive license not allowed ({lic}): {ident}")
    files = md.get("files", [])
    if not fname:
        mp4s = [f for f in files if f["name"].lower().endswith(".mp4") and 0 < int(f.get("size", 0) or 0) <= MAX_BYTES]
        mp4s.sort(key=lambda f: int(f.get("size", 0) or 0))
        if not mp4s: raise SystemExit(f"No mp4 in IA item {ident}")
        fname = mp4s[-1]["name"]
    key = re.sub(r"[^A-Za-z0-9]+", "_", f"ia_{ident}_{fname}")[:90]; path = os.path.join(CACHE, key + ".mp4"); mp = path + ".json"
    if os.path.exists(path) and os.path.exists(mp): return path, json.load(open(mp))
    os.makedirs(CACHE, exist_ok=True)
    if not _download([f"https://archive.org/download/{urllib.parse.quote(ident)}/{urllib.parse.quote(fname)}"], path):
        raise SystemExit(f"Download failed: ia:{spec}")
    lic_name = "Public domain" if "publicdomain" in lic else ("CC BY-SA" if "by-sa" in lic else "CC BY")
    m = dict(title=md.get("metadata", {}).get("title", ident), artist=str(md.get("metadata", {}).get("creator", "Internet Archive"))[:80],
             license=lic_name, page=f"https://archive.org/details/{ident}", source="Internet Archive", ok=True)
    json.dump(m, open(mp, "w")); return path, m


# ---------------- DVIDS (U.S. military media, public domain when the page says so) ----------------
DV_UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36"

def dvids_fetch(vid):
    """dvids:<video id>, e.g. dvids:1008379. Refuses anything whose page does not say PUBLIC DOMAIN."""
    import html as _h
    vid = re.sub(r"\D", "", vid.split("/video/")[-1].split("/")[0])
    path = os.path.join(CACHE, f"dvids_{vid}.mp4"); mp = path + ".json"
    if os.path.exists(path) and os.path.exists(mp): return path, json.load(open(mp))
    os.makedirs(CACHE, exist_ok=True)
    page = subprocess.run(["curl", "-s", "-L", "-m", "40", "-A", DV_UA, f"https://www.dvidshub.net/video/{vid}"], capture_output=True, text=True).stdout
    if "PUBLIC DOMAIN" not in page: raise SystemExit(f"dvids:{vid} page does not say PUBLIC DOMAIN (or was blocked); skip it")
    mp4s = sorted(set(re.findall(r'https://d34w7g4gy10iej\.cloudfront\.net/[^"\s]+\.mp4', page)), key=lambda u: ("-" in u.rsplit("/", 1)[-1], u))
    if not mp4s: raise SystemExit(f"dvids:{vid}: no mp4 link on the page")
    if not _download([mp4s[0]], path): raise SystemExit(f"Download failed: dvids:{vid}")
    txt = re.sub(r"\s+", " ", _h.unescape(re.sub(r"<[^>]+>", " ", re.sub(r"<script.*?</script>", "", page, flags=re.S))))
    m = re.search(r"PUBLIC DOMAIN This work, (.{0,200}?) , by (.{0,80}?) , identified by DVIDS", txt)
    title, by = (m.group(1), m.group(2)) if m else (f"DVIDS video {vid}", "U.S. Department of Defense")
    meta = dict(title=title, artist=f"{by} (DVIDS video {vid})", license="Public domain", page=f"https://www.dvidshub.net/video/{vid}",
                source="DVIDS", ok=True, note="The appearance of U.S. Department of Defense (DoD) visual information does not imply or constitute DoD endorsement.")
    json.dump(meta, open(mp, "w")); return path, meta

# ---------------- dispatcher ----------------
IMG_EXT = (".png", ".jpg", ".jpeg", ".webp")

def fetch(clip):
    """Prefixes: nasa:, ia:, File: (Commons), file:<local path>, url:<https url> (e.g. an AI image from Canva or
    ElevenLabs). For file:/url: put credit info in the segment's "credit"/"license"/"artist" or the spec's "ai_media"."""
    if clip.startswith("file:"):
        path = clip[5:]
        return path, {"title": os.path.basename(path), "artist": "", "license": "", "source": "own/AI-generated"}
    if clip.startswith("url:"):
        import hashlib, urllib.request
        url = clip[4:]; ext = os.path.splitext(url.split("?")[0])[1].lower() or ".png"
        d = "/home/claude/clips"; os.makedirs(d, exist_ok=True)
        path = os.path.join(d, "url_" + hashlib.sha1(url.encode()).hexdigest()[:16] + ext)
        if not os.path.exists(path):
            subprocess.run(["curl", "-sS", "--fail", "-L", "-m", "180", "-o", path, url], check=True)
        return path, {"title": os.path.basename(path), "artist": "", "license": "", "source": "AI-generated"}
    if clip.startswith("nasa:"): return nasa_fetch(clip[5:])
    if clip.startswith("dvids:"): return dvids_fetch(clip[6:])
    if clip.startswith("ia:"): return ia_fetch(clip[3:])
    path, m = commons.fetch(clip); m.setdefault("source", "Wikimedia Commons"); return path, m

def sheet(clip, out, n=8):
    from PIL import Image, ImageDraw
    path, m = fetch(clip)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], capture_output=True, text=True).stdout or 1)
    tiles = []
    for i in range(n):
        t = dur * (i + .5) / n; f = f"/tmp/_sheet_{i}.jpg"
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", f"{t:.2f}", "-i", path, "-frames:v", "1", "-vf", "scale=320:-1", f])
        im = Image.open(f).convert("RGB"); ImageDraw.Draw(im).text((6, 6), f"{t:.1f}s", fill=(255, 255, 0)); tiles.append(im)
    s = Image.new("RGB", (sum(t.size[0] for t in tiles), max(t.size[1] for t in tiles))); x = 0
    for t in tiles: s.paste(t, (x, 0)); x += t.size[0]
    s.save(out, quality=80); return out, round(dur, 1)

if __name__ == "__main__":
    if sys.argv[1] == "search":
        src, terms = sys.argv[2], " ".join(sys.argv[3:])
        if src == "nasa":
            for r in nasa_search(terms): print(("OK " if r["ok"] else "NO ") + f"{r['clip']} | {r['title'][:70]} | {r['center']} {r['date']}")
        elif src == "ia":
            for r in ia_search(terms): print(("OK " if r["ok"] else "NO ") + f"{r['clip']} | {r['title']} | {r['license']} | {r['creator']}")
        else:
            for m in commons.search(terms):
                print(("OK " if m["ok"] else "NO ") + f"{m['title']} | {m['license']} | {m['artist'][:40]} | {m['width']}x{m['height']} | {m['duration']:.0f}s")
    elif sys.argv[1] == "sheet":
        print(sheet(sys.argv[2], sys.argv[3]))
