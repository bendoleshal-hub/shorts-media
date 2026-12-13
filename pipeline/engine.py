import math, random, subprocess, os, re, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
FONT = "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf"
EMOJI_FONT = "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"
YEL = (255, 214, 10); WHITE = (255, 255, 255); INK = (15, 12, 30)
RED = (255, 59, 48); GRN = (52, 199, 89); BLU = (10, 132, 255)
SR = 44100

_fc = {}
def font(sz):
    sz = max(8, int(sz))
    if sz not in _fc: _fc[sz] = ImageFont.truetype(FONT, sz)
    return _fc[sz]

def clamp(x, a=0, b=1): return max(a, min(b, x))
def ease_out(t): t = clamp(t); return 1 - (1 - t) ** 3
def ease_back(t):
    t = clamp(t); c1 = 1.9; c3 = c1 + 1
    return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2
def lerp(a, b, t): return a + (b - a) * t

# ---------- emoji ----------
_ef = None; _ecache = {}; _escaled = {}
def emoji_img(ch):
    global _ef
    if ch not in _ecache:
        if _ef is None: _ef = ImageFont.truetype(EMOJI_FONT, 109)
        im = Image.new("RGBA", (160, 160), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((80, 80), ch, font=_ef, embedded_color=True, anchor="mm")
        bb = im.getbbox()
        _ecache[ch] = im.crop(bb) if bb else im
    return _ecache[ch]

def paste_emoji(img, ch, cx, cy, size, rot=0, alpha=1.0):
    size = int(size)
    if size < 4: return
    key = (ch, size)
    if key not in _escaled:
        e = emoji_img(ch)
        s = size / max(e.size)
        _escaled[key] = e.resize((max(1, int(e.size[0] * s)), max(1, int(e.size[1] * s))), Image.LANCZOS)
        if len(_escaled) > 400: _escaled.pop(next(iter(_escaled)))
    e = _escaled[key]
    if rot: e = e.rotate(rot, resample=Image.BICUBIC, expand=True)
    if alpha < 1:
        e = e.copy(); a = e.getchannel("A").point(lambda v: int(v * alpha)); e.putalpha(a)
    img.paste(e, (int(cx - e.size[0] / 2), int(cy - e.size[1] / 2)), e)

def text(d, s, cx, cy, size, fill=WHITE, t=1.0, stroke=10, shadow=True):
    if t <= 0: return
    sc = ease_back(t); f = font(size * sc); sw = max(1, int(stroke * sc))
    if shadow: d.text((cx + 6, cy + 8), s, font=f, fill=INK, anchor="mm", stroke_width=sw, stroke_fill=INK)
    d.text((cx, cy), s, font=f, fill=fill, anchor="mm", stroke_width=sw, stroke_fill=INK)

# ---------- elements (declarative visuals per beat) ----------
class E:  # emoji
    def __init__(s, ch, x, y, size, at=0.0, anim="pop", end=None):
        s.ch, s.x, s.y, s.size, s.at, s.anim, s.end = ch, x, y, size, at, anim, end
    def draw(s, img, d, t, dur):
        u = t - s.at
        if u < 0 or (s.end is not None and t > s.end): return
        x, y, sz, rot = s.x, s.y, s.size, 0
        p = ease_back(u / .35)
        a = s.anim
        if a == "slide_l": x = lerp(-400, s.x, ease_out(u / .5)); p = 1
        if a == "slide_r": x = lerp(W + 400, s.x, ease_out(u / .5)); p = 1
        if a == "drop": y = lerp(-300, s.y, ease_out(u / .45)); p = 1
        sz = sz * p
        y += 10 * math.sin(t * 3 + s.x)  # gentle bob for life
        if a == "shake": rot = 8 * math.sin(u * 25) * max(0, 1 - u / 1.2)
        if a == "spin": rot = -u * 120
        if a == "pulse": sz *= 1 + .08 * math.sin(u * 8)
        if a == "wiggle": rot = 10 * math.sin(u * 6)
        paste_emoji(img, s.ch, x, y, sz, rot)

class T:  # label text
    def __init__(s, txt, x, y, size, col=WHITE, at=0.0, stroke=9):
        s.txt, s.x, s.y, s.size, s.col, s.at, s.stroke = txt, x, y, size, col, at, stroke
    def draw(s, img, d, t, dur):
        text(d, s.txt, s.x, s.y + 4 * math.sin(t * 4), s.size, s.col, (t - s.at) / .3, s.stroke, shadow=s.stroke > 0)

class MARK:  # check or cross
    def __init__(s, x, y, ok=True, at=0.0, r=60):
        s.x, s.y, s.ok, s.at, s.r = x, y, ok, at, r
    def draw(s, img, d, t, dur):
        u = (t - s.at) / .3
        if u <= 0: return
        r = s.r * ease_back(u); cx, cy = s.x, s.y
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=GRN if s.ok else RED, outline=INK, width=6)
        w = max(3, int(r * .22))
        if s.ok:
            d.line([(cx - r * .45, cy), (cx - r * .1, cy + r * .38), (cx + r * .5, cy - r * .35)], fill=WHITE, width=w, joint="curve")
        else:
            k = r * .4
            d.line([(cx - k, cy - k), (cx + k, cy + k)], fill=WHITE, width=w)
            d.line([(cx - k, cy + k), (cx + k, cy - k)], fill=WHITE, width=w)

class COUNT:
    def __init__(s, a, b, fmt, x, y, size, col=YEL, at=0.0, dur=1.5):
        s.a, s.b, s.fmt, s.x, s.y, s.size, s.col, s.at, s.dur = a, b, fmt, x, y, size, col, at, dur
    def draw(s, img, d, t, dur):
        u = t - s.at
        if u < 0: return
        v = lerp(s.a, s.b, ease_out(u / s.dur))
        text(d, s.fmt.format(v), s.x, s.y, s.size, s.col, u / .3, 14)

class CARD:
    def __init__(s, x0, y0, x1, y1, at=0.0, col=WHITE):
        s.b, s.at, s.col = (x0, y0, x1, y1), at, col
    def draw(s, img, d, t, dur):
        u = (t - s.at) / .3
        if u <= 0: return
        k = ease_back(u); x0, y0, x1, y1 = s.b; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        hw, hh = (x1 - x0) / 2 * k, (y1 - y0) / 2 * k
        d.rounded_rectangle([cx - hw + 8, cy - hh + 10, cx + hw + 8, cy + hh + 10], radius=40, fill=INK)
        d.rounded_rectangle([cx - hw, cy - hh, cx + hw, cy + hh], radius=40, fill=s.col, outline=INK, width=7)

class TIMELINE:
    """points: list of (frac 0..1, top label, bottom label, emoji, at)"""
    def __init__(s, y, points, at=0.0, x0=110, x1=970):
        s.y, s.points, s.at, s.x0, s.x1 = y, points, at, x0, x1
    def draw(s, img, d, t, dur):
        u = (t - s.at) / .6
        if u <= 0: return
        xe = lerp(s.x0, s.x1, ease_out(u))
        d.line([(s.x0, s.y + 6), (xe, s.y + 6)], fill=INK, width=20)
        d.line([(s.x0, s.y), (xe, s.y)], fill=WHITE, width=16)
        for fr, top, bot, em, pat in s.points:
            v = (t - pat) / .3
            if v <= 0: continue
            x = lerp(s.x0, s.x1, fr); r = 22 * ease_back(v)
            d.ellipse([x - r, s.y - r, x + r, s.y + r], fill=YEL, outline=INK, width=5)
            if em: paste_emoji(img, em, x, s.y - 150, 150 * ease_back(v))
            if top: text(d, top, x, s.y - 300 if em else s.y - 70, 52, YEL, v, 7)
            if bot: text(d, bot, x, s.y + 75, 46, WHITE, v, 6)

class F:  # custom drawing fn(img, d, t, dur)
    def __init__(s, fn): s.fn = fn
    def draw(s, img, d, t, dur): s.fn(img, d, t, dur)

# ---------- background ----------
def gradient(c1, c2):
    a = np.linspace(0, 1, H)[:, None, None]
    arr = (np.array(c1)[None, None, :] * (1 - a) + np.array(c2)[None, None, :] * a)
    arr = np.repeat(arr, W, axis=1).astype(np.uint8)
    return Image.fromarray(arr, "RGB")

def bg_dots(d, t, col, seed):
    rnd = random.Random(seed)
    for i in range(24):
        x0 = rnd.uniform(0, W); y0 = rnd.uniform(0, H); r = rnd.uniform(10, 44); sp = rnd.uniform(40, 130)
        y = (y0 - t * sp) % (H + 200) - 100; x = x0 + 30 * math.sin(t * 1.3 + i)
        d.ellipse([x - r, y - r, x + r, y + r], fill=col)

# ---------- TTS ----------
# Kokoro voice + misaki G2P (Kokoro's own pronunciation front end; much better than raw espeak on names, numbers
# and stress). Unknown words fall back to Kokoro's espeak phonemizer. Speed is capped: >1.1 slurs words.
_k = None; _g2p = None
ABBR = {"Dec.": "December", "Jan.": "January", "Feb.": "February", "Aug.": "August", "Sept.": "September",
        "Oct.": "October", "Nov.": "November", "Mt.": "Mount", "St.": "Saint", "Dr.": "Doctor", "vs.": "versus",
        "approx.": "about", "ft": "feet", "mph": "miles per hour", "km": "kilometers", "kg": "kilograms",
        "lbs": "pounds", "°F": " degrees Fahrenheit", "°C": " degrees Celsius", "%": " percent", "&": " and "}

def normalize(txt):
    for a, b in ABBR.items():
        if a in ("°F", "°C", "%", "&"): txt = txt.replace(a, b)
        else: txt = re.sub(r"(?<![\w])" + re.escape(a) + r"(?![\w])", b, txt)
    func = r"(?:to|in|and|of|for|a|an|the|per|each|on|at|by|from|with|or|is|was|were|that|which|this|it)\b"
    def money(m):  # "$114 million bridge" -> "114 million dollar bridge"; "cost $5 million." -> "5 million dollars."
        amt = m.group(1) + (" " + m.group(2) if m.group(2) else "")
        nxt = txt[m.end():]
        adj = re.match(r"\s+[a-z]", nxt) and not re.match(r"\s+" + func, nxt)
        return amt + (" dollar" if adj else " dollars")
    txt = re.sub(r"\$(\d[\d,.]*)(?:\s*(million|billion|trillion))?", money, txt)
    txt = txt.replace("…", ",").replace("—", ",").replace("–", " to ")
    return re.sub(r"\s+", " ", txt).strip()

def phonemes(txt):
    global _g2p
    try:
        from misaki import en
        if _g2p is None: _g2p = en.G2P(trf=False, british=False, fallback=None)
        _, toks = _g2p(txt)
    except Exception as e:
        print("WARN misaki unavailable, using espeak:", e); return None
    out = []
    for t in toks:
        ph = t.phonemes
        if not ph or "❓" in ph:
            try: ph = _k.tokenizer.phonemize(t.text, "en-us").strip()
            except Exception: return None  # give up on G2P for this line; Kokoro phonemizes the raw text
            print(f"note: '{t.text}' pronounced via espeak fallback")
        out.append(ph + (t.whitespace or ""))
    return "".join(out)

def tts(txt, path, voice="af_heart", speed=1.05):
    global _k
    if os.path.exists(path):
        a, sr = read_wav(path); return a
    import soundfile as sf
    from kokoro_onnx import Kokoro
    from scipy.signal import resample_poly
    if _k is None: _md = os.environ.get("TTS_MODEL_DIR", "/home/claude/tts"); _k = Kokoro(os.path.join(_md, "kokoro-v1.0.onnx"), os.path.join(_md, "voices-v1.0.bin"))
    speed = min(float(speed), 1.1)
    clean = normalize(txt); ph = phonemes(clean)
    if ph: a, sr = _k.create(ph, voice=voice, speed=speed, lang="en-us", is_phonemes=True)
    else: a, sr = _k.create(clean, voice=voice, speed=speed, lang="en-us")
    a = np.asarray(a, dtype=np.float64)
    thr = 0.02 * np.abs(a).max(); idx = np.where(np.abs(a) > thr)[0]
    a = a[max(0, idx[0] - int(.03 * sr)): idx[-1] + int(.08 * sr)]
    a = resample_poly(a, SR, sr)  # band-limited resample (linear interpolation added hiss/aliasing)
    f = int(.008 * SR); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)  # no clicks at edges
    sf.write(path, a, SR)
    return a

def read_wav(path):
    import soundfile as sf
    a, sr = sf.read(path); return a, sr

def word_times(txt, dur):
    words = txt.split()
    wts = []
    for i, w in enumerate(words):
        base = len(re.sub(r"[^\w]", "", w)) + 2.5
        pause = 0
        if i < len(words) - 1:
            if w[-1] in ",:;": pause = 5
            elif w[-1] in ".?!": pause = 8
        wts.append((base, pause))
    tot = sum(b + p for b, p in wts)
    out, acc = [], 0.0
    for w, (b, p) in zip(words, wts):
        out.append((w, acc / tot * dur, (acc + b) / tot * dur)); acc += b + p
    return out

# ---------- music ----------
# Clean beat, no noise anywhere (white-noise hats/snares and hard note cut-offs read as static/crackle on phones).
# Every sound is a sum of sines with a smooth attack and a release that reaches exactly zero; the bus is low-passed.
def _env(n, a=0.004, r=0.03, decay=0.0):
    t = np.arange(n) / SR; e = np.exp(-t * decay) if decay else np.ones(n)
    na, nr = max(1, int(a * SR)), max(1, min(n - 1, int(r * SR)))
    e[:na] *= np.linspace(0, 1, na); e[-nr:] *= np.cos(np.linspace(0, np.pi / 2, nr)) ** 2
    return e

def _lowpass(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / fc) ** 8), len(x))

def make_music(T, seed, cuts, active):
    n = int(SR * T); out = np.zeros(n)
    keys = [1.0, 1.122, 0.891, 1.189, 0.944]
    kf = keys[seed % len(keys)]; bpm = [100, 104, 108, 96, 112][seed % 5]; beat = 60 / bpm
    def add(sig, start):
        i = int(start * SR); j = min(n, i + len(sig))
        if i < n and j > i: out[i:j] += sig[:j - i]
    def tone(freqs, dur, decay, amp, a=0.004, r=0.04, harm=(1.0,)):
        m = int(dur * SR); t = np.arange(m) / SR
        s = sum(amp * h * np.sin(2 * np.pi * f * (k + 1) * t) for f in freqs for k, h in enumerate(harm))
        return s * _env(m, a, r, decay)
    kt = np.arange(int(.32 * SR)) / SR
    kick = np.sin(2 * np.pi * (45 * kt + 110 / 28 * (1 - np.exp(-kt * 28)))) * _env(len(kt), .002, .05, 10)
    clap = tone([196, 311, 466], .16, 26, .22, a=.002, r=.03)          # tonal clap/rim, no noise
    tick = tone([3520, 5274], .035, 90, .05, a=.001, r=.012)            # soft tonal shaker tick (no hiss)
    progs = [[(130.81, [261.63, 329.63, 392.0]), (98.0, [246.94, 293.66, 392.0]), (110.0, [220.0, 261.63, 329.63]), (87.31, [220.0, 261.63, 349.23])],
             [(110.0, [220.0, 261.63, 329.63]), (87.31, [220.0, 261.63, 349.23]), (130.81, [261.63, 329.63, 392.0]), (98.0, [246.94, 293.66, 392.0])]]
    prog = progs[seed % 2]; nb = int(T / beat) + 1
    for b in range(nb):
        s = b * beat
        if s >= T - .25: break
        root, ch = prog[(b // 4) % 4]
        add(kick * .95, s)
        if b % 2: add(clap, s)
        add(tick, s + beat / 2); add(tick * .6, s + beat * .75)
        add(tone([root * kf], beat * .48, 5, .30, a=.006, r=.06, harm=(1, .35, .12)), s)                 # bass on the beat
        add(tone([root * kf], beat * .40, 6, .22, a=.006, r=.06, harm=(1, .35, .12)), s + beat * .5)     # and the off-beat
        if b % 4 == 0:  # warm pad, one chord per bar
            add(tone([f * kf for f in ch], beat * 3.9, .6, .045, a=.08, r=.4, harm=(1, .25)), s)
    for b in range(nb * 2):  # pluck arpeggio on eighths
        s = b * beat / 2
        if s >= T - .3: break
        root, ch = prog[(int(s / beat) // 4) % 4]
        f = ch[(b * (1 + seed % 2)) % 3] * 2 * kf
        add(tone([f], .22, 16, .07, a=.003, r=.05, harm=(1, .3)), s)
    out = _lowpass(out, 7000)
    m = out / max(1e-9, np.abs(out).max())
    k = int(.15 * SR); env = np.convolve(active, np.ones(k) / k, "same")
    return m * (0.62 - 0.30 * np.clip(env, 0, 1))  # clearly audible beat, still under the voice

# ---------- short renderer ----------
def render_short(name, title, title_emoji, colors, dotcol, beats, highlight, seed, outdir, stills=False):
    """beats: list of (narration, [elements])"""
    os.makedirs(outdir, exist_ok=True)
    tmpd = os.path.join(outdir, "_" + name); os.makedirs(tmpd, exist_ok=True)
    audios, timeline, t0 = [], [], 0.25
    for i, (txt, els) in enumerate(beats):
        a = tts(txt, os.path.join(tmpd, f"vo_{i}.wav"))
        dur = len(a) / SR
        bd = dur + 0.35 if i < len(beats) - 1 else dur + 0.9
        if i == 0: bd += t0
        start = sum(b[3] for b in timeline)
        vstart = start + (t0 if i == 0 else 0.05)
        timeline.append((txt, els, vstart, bd, dur, a))
    T = sum(b[3] for b in timeline)
    bgimg = gradient(*colors)
    words = []
    for txt, els, vs, bd, dur, a in timeline:
        for w, ws, we in word_times(txt, dur): words.append((w, vs + ws, vs + we))
    hl = set(x.upper() for x in highlight)

    def frame(gt):
        # which beat
        acc = 0
        for bi, (txt, els, vs, bd, dur, a) in enumerate(timeline):
            if gt < acc + bd or bi == len(timeline) - 1: break
            acc += bd
        t = gt - acc
        img = bgimg.copy(); d = ImageDraw.Draw(img)
        bg_dots(d, gt, dotcol, seed)
        for el in els: el.draw(img, d, t, bd)
        # title chip
        f = font(54); tw = d.textlength(title, font=f)
        cw = tw + (100 if title_emoji else 0) + 70; cx0 = W / 2 - cw / 2
        d.rounded_rectangle([cx0 + 6, 120 + 8, cx0 + cw + 6, 220 + 8], radius=24, fill=INK)
        d.rounded_rectangle([cx0, 120, cx0 + cw, 220], radius=24, fill=WHITE, outline=INK, width=5)
        d.text((cx0 + 35, 170), title, font=f, fill=INK, anchor="lm")
        if title_emoji: paste_emoji(img, title_emoji, cx0 + 35 + tw + 55, 170, 70)
        # caption: current word
        cur = None
        for w, ws, we in words:
            if ws <= gt: cur = (w, ws, we)
        if cur and gt < cur[2] + 0.6:
            w, ws, we = cur
            clean = re.sub(r"[^\w'$%,.\-]", "", w).strip(",.").upper()
            core = re.sub(r"[^\w]", "", clean)
            col = YEL if (core in hl or any(c.isdigit() for c in core)) else WHITE
            sz = 132 if len(clean) < 9 else int(132 * 9 / len(clean))
            text(d, clean, W / 2, 1330, sz, col, (gt - ws) / .12 * .9 + .1, 13)
        # progress bar
        d.rectangle([0, 0, W, 12], fill=INK); d.rectangle([0, 0, int(W * gt / T), 12], fill=YEL)
        # cut flash
        for b in timeline[1:]:
            pass
        return img

    if stills:
        return frame, timeline, T
    # audio
    n = int(T * SR); voice = np.zeros(n); active = np.zeros(n)
    for txt, els, vs, bd, dur, a in timeline:
        i = int(vs * SR); j = min(n, i + len(a)); voice[i:j] += a[:j - i]; active[i:j] = 1
    voice /= np.abs(voice).max()
    cuts = []; acc = 0
    for b in timeline[:-1]: acc += b[3]; cuts.append(acc)
    mus = make_music(T, seed, cuts, active)
    mix = mus + voice * 0.95
    fo = int(.7 * SR); mix[-fo:] *= np.linspace(1, 0, fo)
    mix /= np.abs(mix).max() * 1.08
    pcm = (mix * 32767).astype(np.int16)
    wav = os.path.join(tmpd, "mix.wav")
    with wave.open(wav, "wb") as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(np.stack([pcm, pcm], 1).tobytes())
    vid = os.path.join(tmpd, "video.mp4")
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                          "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", vid], stdin=subprocess.PIPE)
    nf = int(round(T * FPS))
    for k in range(nf):
        p.stdin.write(frame(k / FPS).tobytes())
    p.stdin.close(); assert p.wait() == 0
    out = os.path.join(outdir, name + ".mp4"); tmp = out.replace(".mp4", ".tmp.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", vid, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-c:a", "aac", "-b:a", "192k", "-shortest", tmp], check=True)
    os.replace(tmp, out)
    return out, T
