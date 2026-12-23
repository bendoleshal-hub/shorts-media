"""Render one real-footage Short from a JSON spec.

Usage: python3 render.py SPEC.json OUT_DIR
Writes OUT_DIR/<slug>.mp4 and OUT_DIR/<slug>.json (title, description with credits, hashtags).
See ../RUNBOOK.md for the spec format.
"""
import sys, os, re, math, json, random, subprocess, wave
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw
from engine import tts, word_times, text, font, make_music, ease_back, ease_out, clamp, paste_emoji, YEL, WHITE, INK, SR, W, H, FPS
import commons, sources

COLORS = {"yellow": YEL, "white": WHITE, "red": (255, 70, 60), "green": (60, 220, 100), "cyan": (80, 220, 255)}
RANK_HDR = 300  # px height of the black title header in ranking mode

def draw_rank_header(d, header):
    """header: list of lines; each line is a list of [text, color] runs, centred."""
    d.rectangle([0, 0, W, RANK_HDR], fill=(0, 0, 0))
    ys = [105, 215] if len(header) == 2 else [150]
    for line, y in zip(header, ys):
        sz = 88
        while sum(d.textlength(t, font=font(sz)) for t, _ in line) > W - 80 and sz > 40: sz -= 4
        f = font(sz); x = W / 2 - sum(d.textlength(t, font=f) for t, _ in line) / 2
        for t, c in line:
            d.text((x, y), t, font=f, fill=COLORS.get(c, WHITE), anchor="lm", stroke_width=5, stroke_fill=(0, 0, 0))
            x += d.textlength(t, font=f)

def draw_rank_list(img, d, beats, cur, t, n):
    """Numbers 1..n down the left; a slot shows its label/emoji from the moment its clip starts."""
    for k in range(1, n + 1):
        y = 470 + (k - 1) * 118
        text(d, f"{k}.", 70, y, 84, YEL, 1.0, 7, shadow=False)
        for b in beats:
            if b.get("rank") != k or b["idx"] > cur["idx"]: continue
            u = 1.0 if b["idx"] < cur["idx"] else clamp(t / .3)
            if u <= 0: continue
            lab = b.get("rank_label", ""); col = COLORS.get(b.get("rank_color", "white"), WHITE)
            f = font(46); x = 125
            if lab:
                d.text((x, y + 4), lab, font=f, fill=col, anchor="lm", stroke_width=5, stroke_fill=(0, 0, 0))
                x += d.textlength(lab, font=f) + 34
            if b.get("rank_emoji"): paste_emoji(img, b["rank_emoji"], x, y + 2, 54 * ease_back(u))


def auto_focus(path, start, span, punch=1.0):
    """Find where the action is: centroid of frame-to-frame motion over the segment, returned as (focus_x, focus_y)
    for the 9:16 cover crop. Falls back to the centre when nothing moves."""
    try:
        pr = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                                        "-of", "json", path], capture_output=True, text=True).stdout)["streams"][0]
        sw, sh = pr["width"], pr["height"]; w = 192; h = max(2, int(round(w * sh / sw / 2)) * 2)
        raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{start:.2f}", "-t", f"{max(.5, span):.2f}", "-i", path,
                              "-vf", f"fps=6,scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
        fr = np.frombuffer(raw, np.uint8)[: len(raw) // (w * h) * w * h].reshape(-1, h, w).astype(np.float32)
        if len(fr) < 2: return .5, .5
        m = np.abs(np.diff(fr, axis=0)).mean(0); m = np.where(m > np.percentile(m, 90), m, 0)
        if m.sum() < 1e-3: return .5, .5
        cx = (m.sum(0) * np.arange(w)).sum() / m.sum() / w; cy = (m.sum(1) * np.arange(h)).sum() / m.sum() / h
        sc = max(W * punch / sw, H * punch / sh); wf = W / (sw * sc); hf = H / (sh * sc)  # visible fraction of the source
        fx = clamp((cx - wf / 2) / (1 - wf), 0, 1) if wf < .999 else .5
        fy = clamp((cy - hf / 2) / (1 - hf), 0, 1) if hf < .999 else .5
        return round(float(fx), 3), round(float(fy), 3)
    except Exception as e:
        print("auto_focus failed:", e); return .5, .5

def render(spec_path, out_dir):
    spec = json.load(open(spec_path)); slug = spec["slug"]
    work = os.path.join("/tmp/shorts_work", slug)
    import shutil; shutil.rmtree(work, ignore_errors=True); os.makedirs(work, exist_ok=True); os.makedirs(out_dir, exist_ok=True)
    HL = {w.upper() for w in spec.get("highlight", [])}
    segs = spec["segments"]; beats = []; t = 0.0; credits = {}; src_q = []
    # ElevenLabs voice (default, see RUNBOOK "Voice"): segments carry "vo_url" (or "vo_file") from
    # creative_generate_speech and optionally "words": [[text, start, end], ...]. Convert each to the cached
    # vo_<i>.wav that engine.tts() picks up, so no local TTS runs for those lines.
    have_el = False
    for i, sg in enumerate(segs):
        src = sg.get("vo_file") or sg.get("vo_url")
        if not src or not sg.get("narration", "").strip(): continue
        raw = os.path.join(work, f"vo_{i}_src.mp3")
        if sg.get("vo_url"):
            subprocess.run(["curl", "-sS", "--fail", "-m", "120", "-o", raw, sg["vo_url"]], check=True)
        else: raw = sg["vo_file"]
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", raw, "-ac", "1", "-ar", "44100",
                        "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse",
                        os.path.join(work, f"vo_{i}.wav")], check=True)
        have_el = True
    if have_el: print("voice: elevenlabs")
    # Fallback natural voice: pre-generate missing narration lines with Chatterbox; engine.tts() then reads these cached WAVs.
    # Falls back to Kokoro automatically if the venv/model is missing or generation fails.
    cbx = "/home/claude/cbx/bin/python"
    if spec.get("voice_engine", "chatterbox") == "chatterbox" and os.path.exists(cbx):
        from engine import normalize
        items = [{"text": normalize(s["narration"]), "out": os.path.join(work, f"vo_{i}.wav")}
                 for i, s in enumerate(segs) if s.get("narration", "").strip() and not os.path.exists(os.path.join(work, f"vo_{i}.wav"))]
        if items:
            job = dict(items=items, exaggeration=spec.get("exaggeration", .55), cfg_weight=spec.get("cfg_weight", .45),
                       voice_ref=spec.get("voice_ref"), seed=spec.get("voice_seed", 7))
            jp = os.path.join(work, "tts_job.json"); json.dump(job, open(jp, "w"))
            r = subprocess.run([cbx, os.path.join(os.path.dirname(os.path.abspath(__file__)), "tts_chatterbox.py"), jp],
                               capture_output=True, text=True)
            if r.returncode != 0 or not all(os.path.exists(it["out"]) for it in items):
                print("WARN chatterbox failed, falling back to Kokoro:", (r.stderr or "")[-400:])
                for it in items:
                    if os.path.exists(it["out"]): os.remove(it["out"])
            else: print("voice: chatterbox")
    for i, s in enumerate(segs):
        path, m = sources.fetch(s["clip"]); credits[m["title"]] = m
        for sh in s.get("shots", [])[1:]:  # extra shots under the same narration line
            sp_, sm = sources.fetch(sh["clip"]); sh["path"] = sp_; sh["meta"] = sm; credits[sm["title"]] = sm
        if s.get("narration", "").strip():
            a = tts(s["narration"], os.path.join(work, f"vo_{i}.wav"), voice=spec.get("voice", "af_heart"), speed=spec.get("speed", 1.05))
            gap = float(spec.get("line_gap", 0.3))  # pause after each line; the fast format uses ~0.12
            dur = max(len(a) / SR + (gap if i < len(segs) - 1 else 0.8) + (0.15 if i == 0 else 0), float(s.get("dur", 0)))
        else:  # silent segment (music + sfx only): explicit duration
            a = np.zeros(1); dur = float(s["dur"])
        beats.append(dict(s, clip_start=float(s.get("start", 0)), path=path, meta=m, start=t, dur=dur, audio=a, idx=i)); t += dur
        for k, sh in enumerate(s.get("shots") or [dict(s)]):  # source quality log, checked by check.py
            pth = path if k == 0 else sh["path"]
            r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", pth], capture_output=True, text=True).stdout.strip().split(",")
            src_q.append(dict(seg=i, shot=k, clip=sh.get("clip", s["clip"]), start=sh.get("start", s.get("start", 0)), punch=float(sh.get("punch", s.get("punch", 1))),
                              height=int(r[1]) if len(r) == 2 and r[1].isdigit() else 0))
    T = t
    if T > 58: print(f"WARNING: {slug} runs {T:.1f}s; Shorts should stay under 60s")
    # base clips: speed, cover-crop to 9:16
    lst = os.path.join(work, "list.txt")
    with open(lst, "w") as L:
        for b in beats:
            sp = float(b.get("speed", 1.0)); out = os.path.join(work, f"base_{b['idx']}.mp4")
            if b.get("focus_x") == "auto" or b.get("focus_y") == "auto":  # opt-in; unreliable on water/reflections
                fx, fy = auto_focus(b["path"], b["clip_start"], b["dur"] * sp, float(b.get("punch", 1)))
                if b.get("focus_x") == "auto": b["focus_x"] = fx
                if b.get("focus_y") == "auto": b["focus_y"] = fy
                print(f"auto-framed segment {b['idx']}: focus_x={b['focus_x']} focus_y={b['focus_y']}")
            vf = f"setpts=PTS/{sp},fps={FPS},tpad=stop_mode=clone:stop_duration={b['dur'] + 1:.2f},scale={int(W * float(b.get('punch', 1)))}:{int(H * float(b.get('punch', 1)))}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H}:(in_w-{W})*{b.get('focus_x', .5)}:(in_h-{H})*{b.get('focus_y', .5)},setsar=1,format=yuv420p"
            if b.get("shots"):
                # shots[0] uses the segment's own clip/start/punch/focus; later shots carry their own. Each shot gets
                # its "dur"; the last one fills whatever is left of the line.
                parts = []; left = b["dur"]
                for k, sh in enumerate(b["shots"]):
                    src = b if k == 0 else sh
                    d_ = left if k == len(b["shots"]) - 1 else min(float(sh["dur"]), left - .3)
                    left -= d_; po = os.path.join(work, f"base_{b['idx']}_{k}.mp4"); sh["_d"] = d_
                    img = src["path"].lower().endswith((".png", ".jpg", ".jpeg", ".webp"))
                    pin = (["-loop", "1", "-framerate", str(FPS), "-t", str(d_ + .5), "-i", src["path"]] if img else
                           ["-ss", str(float(sh.get("start", src.get("clip_start", 0)))), "-t", str(d_ * float(sh.get("speed", 1)) + .5), "-i", src["path"]])
                    pu = float(sh.get("punch", 1)); fx = sh.get("focus_x", .5); fy = sh.get("focus_y", .5)
                    zz = float(sh.get("zoom", .2 if img else .1))
                    # ffmpeg's crop evaluates w/h only once, so a zoom written there never moves. Crop at the base framing here;
                    # the overlay pass applies the push-in per shot (sh["_z"]).
                    vf_ = (f"setpts=PTS/{float(sh.get('speed', 1))},fps={FPS},tpad=stop_mode=clone:stop_duration={d_ + 1:.2f},"
                           f"scale={int(W * pu)}:{int(H * pu)}:force_original_aspect_ratio=increase:flags=lanczos,"
                           f"crop={W}:{H}:(in_w-{W})*{fx}:(in_h-{H})*{fy},setsar=1,format=yuv420p")
                    sh["_z"] = zz
                    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *pin, "-an", "-vf", vf_, "-t", f"{d_:.3f}", "-r", str(FPS),
                                    "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", po], check=True)
                    parts.append(po)
                pl = os.path.join(work, f"shots_{b['idx']}.txt")
                open(pl, "w").write("".join(f"file '{x}'\n" for x in parts))
                subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", pl, "-c", "copy", out], check=True)
                b["zoom"] = 0  # shots carry their own push-in, applied in the overlay pass
                L.write(f"file '{out}'\n"); continue
            is_img = b["path"].lower().endswith((".png", ".jpg", ".jpeg", ".webp"))
            inp = (["-loop", "1", "-framerate", str(FPS), "-t", str(b["dur"] + .5), "-i", b["path"]] if is_img else
                   ["-ss", str(b["clip_start"]), "-t", str(b["dur"] * sp + .5), "-i", b["path"]])
            if is_img: b.setdefault("zoom", .2)  # stills get a slow push-in so they move like footage
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", *inp, "-an",
                            "-vf", vf, "-t", str(b["dur"]), "-r", str(FPS), "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", out + ".tmp.mp4"], check=True)
            os.replace(out + ".tmp.mp4", out); L.write(f"file '{out}'\n")
    base = os.path.join(work, "base_all.mp4")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", base], check=True)
    # overlay pass
    words = []
    for b in beats:
        if not b.get("narration", "").strip(): continue
        off = b["start"] + (0.15 if b["idx"] == 0 else 0.05)
        if b.get("words"):  # exact timings from ElevenLabs (seconds from the line's start)
            lead = 0.0
            for w, ws, we in b["words"]: words.append((w, off + float(ws) - lead, off + float(we) - lead))
        else:
            for w, ws, we in word_times(b["narration"], len(b["audio"]) / SR): words.append((w, off + ws, off + we))
    ranking = spec.get("template") == "ranking"
    n_ranks = max([b.get("rank", 0) for b in beats] + [0])
    over = os.path.join(work, "over.mp4"); nf = int(round(T * FPS))
    dec = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-i", base, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    enc = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                            "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", over], stdin=subprocess.PIPE)
    g = np.zeros((H, W, 1), np.float32)
    g[:420, :, 0] = np.linspace(.55, 0, 420)[:, None]; g[1150:1650, :, 0] = np.linspace(0, .5, 500)[:, None]; g[1650:, :, 0] = .5
    rnd = random.Random(1)
    for k in range(nf):
        gt = k / FPS
        raw = dec.stdout.read(W * H * 3)
        if len(raw) < W * H * 3: break
        b = next(x for x in beats[::-1] if gt >= x["start"]); t = gt - b["start"]
        arr = np.frombuffer(raw, np.uint8).reshape(H, W, 3)
        z = 1 + float(b.get("zoom", .12)) * clamp(t / b["dur"], 0, 1)
        if b.get("shots"):
            ts_ = 0.0
            for sh in b["shots"]:
                if t < ts_ + sh["_d"] or sh is b["shots"][-1]:
                    z = 1 + sh["_z"] * clamp((t - ts_) / sh["_d"], 0, 1); break
                ts_ += sh["_d"]
        if z > 1.002:
            cw, ch = int(W / z), int(H / z); x0, y0 = (W - cw) // 2, (H - ch) // 2
            arr = np.asarray(Image.fromarray(arr).crop((x0, y0, x0 + cw, y0 + ch)).resize((W, H), Image.BILINEAR))
        arr = arr.astype(np.float32) * (1 - g)
        if t < .1 and b["idx"] > 0: arr = arr + (255 - arr) * (.6 * (1 - t / .1))
        img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
        if b.get("shake") and arr.mean() > float(b.get("shake_threshold", 120)):
            img = img.transform(img.size, Image.AFFINE, (1, 0, rnd.randint(-14, 14), 0, 1, rnd.randint(-14, 14)))
        d = ImageDraw.Draw(img)
        role = b.get("role")
        if ranking:
            draw_rank_header(d, spec["rank_header"]); draw_rank_list(img, d, beats, b, t, n_ranks)
        elif role in ("hook", "outro"):
            lines = spec.get("hook_text" if role == "hook" else "outro_text", ["COMMENT", "& FOLLOW"] if role == "outro" else [])
            for j, ln in enumerate(lines):
                # hook text is fully on screen from frame 0 (the frame people see while scrolling, and the thumbnail)
                tt = 1.0 if role == "hook" else (t - .25 * j) / .3
                big = spec.get("hook_big_line", 0)  # which line is the payoff: drawn biggest and in yellow
                sz = 130 if j == big else 92
                while d.textlength(ln, font=font(sz)) > W - 120 and sz > 50: sz -= 4  # never touch the edges
                y = 330 + j * (150 if big == 1 else 140)
                text(d, ln, W / 2, y, sz, YEL if j == big else WHITE, tt, 14 if j == big else 12)
        if b.get("label") and not ranking:
            u = ease_back(t / .35)
            if u > 0:
                f = font(64 * u); tw = d.textlength(b["label"], font=f); cw = tw + 80 * u; x0 = W / 2 - cw / 2
                d.rounded_rectangle([x0 + 6, 228, x0 + cw + 6, 228 + 100 * u + 6], radius=26, fill=INK)
                d.rounded_rectangle([x0, 222, x0 + cw, 222 + 100 * u], radius=26, fill=YEL, outline=INK, width=6)
                d.text((W / 2, 222 + 50 * u), b["label"], font=f, fill=INK, anchor="mm")
        for st in b.get("stamps", []):
            at = float(st.get("at", 1.0))
            if t <= at: continue
            txt = st["text"]
            if "count_to" in st:
                v = float(st["count_to"]) * ease_out((t - at) / 1.5); txt = st.get("fmt", "{:,.0f}").format(v)
            text(d, txt, W / 2, st.get("y", 620), st.get("size", 140), COLORS.get(st.get("color", "yellow"), YEL), (t - at) / .3, max(6, st.get("size", 140) // 10))
        cur = None
        for w, ws, we in words:
            if ws <= gt: cur = (w, ws, we)
        hook_shown = role == "hook" and spec.get("hook_text") and not ranking
        if cur and gt < cur[2] + .5 and not hook_shown:
            w, ws, we = cur
            clean = re.sub(r"[^\w'$%,.\-]", "", w).strip(",.").upper(); core = re.sub(r"[^\w.]", "", clean)
            col = YEL if (core in HL or any(c.isdigit() for c in core)) else WHITE
            sz = 140 if len(clean) < 9 else int(140 * 9 / len(clean))
            text(d, clean, W / 2, 1380, sz, col, (gt - ws) / .12 * .9 + .1, 14)
        cred = b.get("credit") or credit_short(b["meta"])
        if b.get("shots"):  # credit follows the shot on screen
            acc = 0.0
            for k, sh in enumerate(b["shots"]):
                acc += sh.get("_d", 0)
                if t < acc or k == len(b["shots"]) - 1:
                    if k > 0: cred = sh.get("credit") or credit_short(sh["meta"])
                    break
        d.text((40, H - 330), cred, font=font(26), fill=(235, 235, 235), stroke_width=3, stroke_fill=(0, 0, 0))
        if not ranking: d.rectangle([0, 0, W, 12], fill=INK); d.rectangle([0, 0, int(W * gt / T), 12], fill=YEL)
        nc = spec.get("name_card")
        if nc and not ranking:  # who the animal is: big card after the hook, then a small persistent name tag
            nat = float(nc.get("at", beats[1]["start"] if len(beats) > 1 else 2.5)); ndur = float(nc.get("dur", 3.8))
            if nat <= gt < nat + ndur:
                u = ease_back((gt - nat) / .35); fo = clamp((nat + ndur - gt) / .3)
                if u > 0 and fo > 0:
                    fn = font(int(92 * u)); fl = font(int(56 * u)); rows = nc.get("lines", [])
                    wmax = max([d.textlength(nc["name"], font=fn)] + [d.textlength(r_, font=fl) for r_ in rows]) + 80
                    y0 = 250; hgt = 124 + 68 * len(rows)
                    d.rounded_rectangle([W / 2 - wmax / 2 + 8, y0 + 8, W / 2 + wmax / 2 + 8, y0 + hgt * u + 8], radius=30, fill=INK)
                    d.rounded_rectangle([W / 2 - wmax / 2, y0, W / 2 + wmax / 2, y0 + hgt * u], radius=30, fill=(16, 24, 48), outline=(0, 190, 210), width=6)
                    d.text((W / 2, y0 + 62 * u), nc["name"], font=fn, fill=YEL, anchor="mm")
                    for j, r_ in enumerate(rows): d.text((W / 2, y0 + (132 + 68 * j) * u), r_, font=fl, fill=WHITE, anchor="mm")
            elif gt >= nat + ndur:
                ft2 = font(44); tw2 = d.textlength(nc["name"], font=ft2)
                d.rounded_rectangle([W / 2 - tw2 / 2 - 24, 124, W / 2 + tw2 / 2 + 24, 184], radius=22, fill=(16, 24, 48), outline=(0, 190, 210), width=3)
                d.text((W / 2, 154), nc["name"], font=ft2, fill=WHITE, anchor="mm")
        if spec.get("series_tag") and not ranking and role != "hook":  # channel identity badge, on screen the whole video
            ft = font(50); tag = spec["series_tag"]; tw = d.textlength(tag, font=ft)
            d.rounded_rectangle([W / 2 - tw / 2 - 30, 36, W / 2 + tw / 2 + 30, 114], radius=26, fill=(0, 190, 210), outline=INK, width=4)
            d.text((W / 2, 75), tag, font=ft, fill=INK, anchor="mm")
        enc.stdin.write(img.tobytes())
    enc.stdin.close(); assert enc.wait() == 0; dec.stdout.close(); dec.wait()
    # audio
    n = int(T * SR); voice = np.zeros(n); active = np.zeros(n); sfx = np.zeros(n); rng = np.random.default_rng(3)
    lp = lambda x, k: np.convolve(x, np.ones(k) / k, "same")
    for b in beats:
        i = int((b["start"] + (0.15 if b["idx"] == 0 else 0.05)) * SR); a = np.array(b["audio"], dtype=float); j = min(n, i + len(a))
        if len(a) > 4000:  # smooth edges: trimmed lines otherwise start/stop on a hard edge and click (heard as static)
            fi, fo_ = int(.012 * SR), int(.045 * SR); a[:fi] *= np.linspace(0, 1, fi); a[-fo_:] *= np.cos(np.linspace(0, np.pi / 2, fo_)) ** 2
        voice[i:j] += a[:j - i]; active[i:j] = 1
        i0 = int(b["start"] * SR); L = min(int(b["dur"] * SR), n - i0); kind = b.get("sfx", "none")
        if kind == "rumble" and spec.get("noise_sfx"):
            ns = lp(lp(rng.standard_normal(L), 60), 40); env = np.minimum(1, np.arange(L) / (SR * .6)) * np.minimum(1, (L - np.arange(L)) / (SR * .4))
            sfx[i0:i0 + L] += ns / np.abs(ns).max() * env * .5
        elif kind == "thunder" and spec.get("noise_sfx"):  # noise-based: off by default (reads as static)
            for tt in (0.25, 1.1):
                Lc = int(1.6 * SR); ns = rng.standard_normal(Lc); e = np.exp(-np.arange(Lc) / (SR * .35))
                cr = lp(ns, 6) * e * .8 + lp(lp(ns, 80), 40) * e * 6; s0 = i0 + int(tt * SR); m_ = max(0, min(Lc, n - s0)); sfx[s0:s0 + m_] += cr[:m_]
        elif kind in ("rush", "lava", "wind", "water") and spec.get("noise_sfx"):  # off by default: sounds like static
            ns = lp(rng.standard_normal(L), 25 if kind != "wind" else 120) * (0.6 + 0.4 * np.sin(np.arange(L) / SR * 7) ** 2)
            sfx[i0:i0 + L] += ns / np.abs(ns).max() * (.25 if kind != "wind" else .4)
        elif kind == "impact":  # clean low boom (sine sweep), no noise
            Lc = int(1.0 * SR); tt_ = np.arange(Lc) / SR; m_ = min(Lc, n - i0)
            sfx[i0:i0 + m_] += (np.sin(2 * np.pi * (40 + 60 * np.exp(-tt_ * 8)) * tt_) * np.exp(-tt_ * 4) * .7)[:m_]
    voice /= max(1e-9, np.abs(voice).max())
    mus = make_music(T, spec.get("music_seed", abs(hash(slug)) % 50), [b["start"] for b in beats[1:]], active)
    duck = 1 - .45 * np.clip(np.convolve(active, np.ones(4410) / 4410, "same"), 0, 1)
    mix = mus * .9 + sfx * duck + voice * .95
    fo = int(.7 * SR); mix[-fo:] *= np.linspace(1, 0, fo); mix /= max(1e-9, np.abs(mix).max()) * 1.05  # no tanh drive
    if spec.get("sound_pairing"):  # owner adds a trending sound in the YouTube app: ship a silent track
        mix = np.zeros(n)
    pcm = (mix * 32767).astype(np.int16); wav = os.path.join(work, "mix.wav")
    with wave.open(wav, "wb") as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(np.stack([pcm, pcm], 1).tobytes())
    out = os.path.join(out_dir, slug + ".mp4")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", over, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-af", "anull" if spec.get("sound_pairing") else "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "44100", "-shortest", out + ".tmp.mp4"], check=True)
    os.replace(out + ".tmp.mp4", out)
    # manifest with full credits
    lines = []
    for m in credits.values():
        if m.get("source") in ("own/AI-generated", "AI-generated"): continue
        nm = re.sub(r"^File:", "", m["title"]); nm = re.sub(r"\.(webm|ogv|mp4)$", "", nm)
        lines.append(f"- {nm[:90]} - {m['artist'] or 'see source page'}, {m['license']} ({m.get('source', 'Wikimedia Commons')})")
    for sg in segs:  # AI-generated visuals are listed and labelled honestly
        if sg.get("ai_note"): lines.append(f"- {sg['ai_note']} (AI-generated illustration)")
    nasa = any("NASA" in (m["artist"] or "") for m in credits.values())
    follow = spec.get("follow_line", "Follow for a new deep-sea weirdo every day.")
    body = spec["description"].rstrip()
    desc = (body if body.startswith("Follow for") else follow + "\n" + body) + "\n\nFootage:\n" + "\n".join(lines)
    if spec.get("sources"): desc += "\nFacts: " + spec["sources"]
    if nasa: desc += "\nNASA does not endorse this video."
    if any("Oceanic and Atmo" in (m["artist"] or "") or "NOAA" in (m.get("title") or "") for m in credits.values()): desc += "\nNOAA does not endorse this video."
    if any(m.get("source") == "DVIDS" for m in credits.values()):
        desc += "\nThe appearance of U.S. Department of Defense (DoD) visual information does not imply or constitute DoD endorsement."
        desc += "\nTeam names, sponsor logos and car liveries in the footage belong to their owners; no affiliation or endorsement is implied."
    if any(sg.get("vo_url") or sg.get("vo_file") for sg in segs): desc += "\n" + spec.get("voice_credit", "Voice: ElevenLabs (elevenlabs.io)")
    desc += "\n\n" + " ".join(spec.get("hashtags", ["#shorts"]))
    man = dict(slug=slug, title=spec["title"][:100], description=desc[:4900], duration=round(T, 1), file=out, category=spec.get("category", "28"), source_quality=src_q)
    json.dump(man, open(os.path.join(out_dir, slug + ".json"), "w"), indent=1)
    print(json.dumps(dict(slug=slug, duration=man["duration"], file=out)))
    return man

def credit_short(m):
    import html as _h
    a = _h.unescape(m.get("artist") or "")
    if "Oceanic and Atmo" in a: a = "NOAA Ocean Exploration"
    for org in ("NASA", "USGS", "NOAA Ocean Exploration", "NOAA", "ESA", "National Park Service", "NPS", "U.S. Space Force", "U.S. Navy", "U.S. Air Force", "FEMA"):
        if org in a: a = org; break
    lic = m.get("license", "")
    return f"{a[:52]} / {lic}" if a else lic

if __name__ == "__main__":
    render(sys.argv[1], sys.argv[2])
