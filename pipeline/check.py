"""Automated quality gate for a rendered Short. Run before publishing:

    python3 pipeline/check.py OUT_DIR/<slug>.mp4 [--spec SPEC.json]

Exits 1 (and prints FAIL lines) if the video breaks a hard rule; prints WARN lines for soft rules.
Hard rules: 1080x1920, has audio, 12-58 s, first frame not dark, no dark/frozen stretches, audio not silent,
hook text present (non-ranking specs), title <= 100 chars.
Soft rules (Growth plan in RUNBOOK.md): 12-25 s, title <= 6 words + #shorts, description starts with the follow line,
ends with a comment prompt (question mark in the last narration).
"""
import sys, json, subprocess, re, os
import numpy as np

W, H = 1080, 1920

def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height:format=duration",
                          "-of", "json", path], capture_output=True, text=True, check=True).stdout
    return json.loads(out)

def frame(path, t, w=270):
    h = w * H // W
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.2f}", "-i", path, "-frames:v", "1", "-vf", f"scale={w}:{h}",
                          "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(h, w).astype(np.float32) if len(raw) == w * h else None

def loudness(path):
    err = subprocess.run(["ffmpeg", "-v", "info", "-i", path, "-af", "volumedetect", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    m = re.search(r"mean_volume: (-?[\d.]+) dB", err)
    return float(m.group(1)) if m else None

def check(path, spec=None, manifest=None):
    fails, warns = [], []
    p = probe(path); streams = p["streams"]; dur = float(p["format"]["duration"])
    v = next((s for s in streams if s["codec_type"] == "video"), None)
    if not v or (v["width"], v["height"]) != (W, H): fails.append(f"video is not {W}x{H}")
    if not any(s["codec_type"] == "audio" for s in streams): fails.append("no audio track")
    if not 12 <= dur <= 58: fails.append(f"duration {dur:.1f}s outside 12-58s")
    elif dur > 35: warns.append(f"duration {dur:.1f}s > 35s (Quality system target 20-35s)")
    # first frame: what scrollers see and the thumbnail
    f0 = frame(path, 0.0)
    if f0 is None or f0.mean() < 35: fails.append(f"first frame is dark (mean {0 if f0 is None else f0.mean():.0f}/255)")
    # sample across the video: dark or frozen stretches
    ts = np.linspace(0.5, max(0.6, dur - 0.5), 12); prev = None; frozen = 0
    for t in ts:
        f = frame(path, t)
        if f is None: fails.append(f"could not decode frame at {t:.1f}s"); continue
        if f.mean() < 22: fails.append(f"near-black frame at {t:.1f}s (mean {f.mean():.0f})")
        if prev is not None and np.abs(f - prev).mean() < 0.8: frozen += 1
        prev = f
    if frozen >= 4: fails.append(f"{frozen} near-identical sampled frames: footage looks frozen")
    if manifest and manifest.get("source_quality"):
        # effective resolution = source lines shown on the 1920-line screen (source height / zoom). Upscaling a small
        # crop is what makes footage look soft. >= 900 is crisp (1080p at <= 1.2x), < 650 is visibly soft (720p zoomed).
        for q in manifest["source_quality"]:
            if not q["height"]: continue
            eff = q["height"] / max(q["punch"], 1.0)
            if q["height"] < 720: fails.append(f"segment {q['seg']} shot {q['shot']}: source only {q['height']}p ({q['clip']})")
            elif eff < 650: fails.append(f"segment {q['seg']} shot {q['shot']}: {q['height']}p source zoomed {q['punch']}x = {eff:.0f} lines (min 650)")
            elif eff < 900: warns.append(f"segment {q['seg']} shot {q['shot']}: {eff:.0f} effective lines (prefer >= 900)")
    lv = loudness(path)
    pairing = bool(spec and spec.get("sound_pairing"))
    if not pairing and (lv is None or lv < -40): fails.append(f"audio near silent (mean {lv} dB)")
    if spec:
        if spec.get("template") != "ranking" and not spec.get("hook_text") and not pairing: fails.append("no hook_text (required for non-ranking)")
        for ln in spec.get("hook_text", []):
            if len(ln.split()) > 4: warns.append(f"hook line '{ln}' has > 4 words")
        last = (spec.get("segments") or [{}])[-1].get("narration", "")
        if "?" not in last and not pairing: warns.append("last narration has no comment prompt question")
        if any(s.get("role") == "outro" for s in spec.get("segments", [])): warns.append("has an outro segment (Growth plan: none)")
    if manifest:
        t = manifest.get("title", "")
        if len(t) > 100: fails.append("title over 100 chars")
        words = [w for w in re.sub(r"#\w+", "", t).split() if re.search(r"\w", w)]
        if len(words) > 6: warns.append(f"title has {len(words)} words (Growth plan: <= 6)")
        if not manifest.get("description", "").startswith("Follow for"): warns.append("description lacks the follow line")
    return fails, warns, dur

if __name__ == "__main__":
    path = sys.argv[1]; spec = None
    if "--spec" in sys.argv: spec = json.load(open(sys.argv[sys.argv.index("--spec") + 1]))
    man_path = os.path.splitext(path)[0] + ".json"
    manifest = json.load(open(man_path)) if os.path.exists(man_path) else None
    fails, warns, dur = check(path, spec, manifest)
    for w in warns: print("WARN", w)
    for f in fails: print("FAIL", f)
    print(("PASS" if not fails else "FAIL") + f" {os.path.basename(path)} {dur:.1f}s")
    sys.exit(1 if fails else 0)
