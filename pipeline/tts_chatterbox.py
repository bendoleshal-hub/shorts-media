"""Natural-sounding narration with Chatterbox (Resemble AI, MIT licence). Runs inside the /home/claude/cbx venv
(installed by setup.sh) and writes 44.1 kHz mono WAVs that engine.tts() then picks up from its cache.

Usage: /home/claude/cbx/bin/python pipeline/tts_chatterbox.py JOB.json
JOB.json: {"items": [{"text": "...", "out": "/path/vo_0.wav"}, ...],
           "exaggeration": 0.55, "cfg_weight": 0.45, "voice_ref": null | "/path/reference.wav", "seed": 7}
- exaggeration: 0.3 calm ... 0.8 very animated (0.5-0.6 = lively but natural)
- cfg_weight:   lower = slower, more deliberate pacing; 0.4-0.5 suits narration
- voice_ref:    optional 8-15 s clean recording of the voice to use (must be a voice we have rights to)
"""
import json, sys, time
import numpy as np, soundfile as sf, torch
from scipy.signal import resample_poly

SR_OUT = 44100

def main(job_path):
    job = json.load(open(job_path))
    torch.set_num_threads(max(1, torch.get_num_threads()))
    torch.manual_seed(int(job.get("seed", 7)))
    from chatterbox.tts import ChatterboxTTS
    t0 = time.time(); m = ChatterboxTTS.from_pretrained(device="cpu")
    if job.get("voice_ref"): m.prepare_conditionals(job["voice_ref"], exaggeration=float(job.get("exaggeration", .55)))
    print(f"chatterbox loaded in {time.time() - t0:.0f}s", flush=True)
    for it in job["items"]:
        t = time.time()
        wav = m.generate(it["text"], exaggeration=float(job.get("exaggeration", .55)), cfg_weight=float(job.get("cfg_weight", .45)))
        a = wav.squeeze().cpu().numpy().astype(np.float64)
        thr = 0.02 * np.abs(a).max(); idx = np.where(np.abs(a) > thr)[0]
        if len(idx): a = a[max(0, idx[0] - int(.03 * m.sr)): idx[-1] + int(.10 * m.sr)]
        a = resample_poly(a, SR_OUT, m.sr)
        f = int(.008 * SR_OUT); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
        a = a / max(1e-9, np.abs(a).max()) * .95
        sf.write(it["out"], a, SR_OUT)
        print(f"  {len(a) / SR_OUT:.1f}s in {time.time() - t:.0f}s: {it['text'][:60]}", flush=True)

if __name__ == "__main__":
    main(sys.argv[1])
