# Documentary Short kit (three.js + real footage)

Worked example: "The blower was invented by accident" (2026-12-23, 44 s). Every frame is drawn by `film.js` into one
1080x1920 canvas: 3D scenes, real footage frames, archive photos, labels and captions. About 1-2 s per 3D frame on 2 cores.

Setup (scratch folder, not the repo):
1. `npm i three`; `ln -s node_modules/three three`; copy this folder; make `assets/`.
2. Fonts: Barlow Condensed SemiBold, Bold, ExtraBold, ExtraBoldItalic, Medium from github.com/google/fonts `ofl/barlowcondensed` -> `assets/`.
3. `pip install --break-system-packages faster-whisper demucs soundfile` (torch from the CPU index).
4. Real-ESRGAN `realesr-general-x4v3.pth` (GitHub release v0.2.5.0) next to `sr.py`, saved as `x4v3.pth`.

Steps:
1. Narration (Everygen `liam`, speed 1.06, stability 38, style 28). Save the returned word timings as `w1.json`.
2. `audio_vo.py` tightens the gaps, leaves a hole for the interview quote and writes `timing.json` + `vo_line.wav`.
   Scene cuts and captions in `film.js` come from `timing.json`, so they follow the voice.
3. `sr.py in.mp4 start dur x y w h outdir W H blend` upscales low-res footage to JPEG frames. Use blend .5-.6 for cars and
   objects, .2 where a masked or small face is visible (higher values distort faces). Crop first: it is slow (~3 s a frame).
4. Interview: `python3 -m demucs --two-stems vocals`, then `mix.py` (voice, quote, original music, sound effects).
5. Serve the folder (`python3 -m http.server 8765`), `python3 shoot.py stills st/a H+1.2 ...` for previews (letters = cue points),
   then `python3 shoot.py video seg.mp4 t0 t1`; join the segments and add `mix.wav`.

Reusable parts: `kit.js` (materials, lights, true Roots rotor profile, rounded boxes, instanced balls for air/water/fuel, flame
textures), `engine.js` (V8 with blower, belt, headers, hood), `wood.js` (1850s wooden machine, hat), `cylsc.js` (two working
cylinders with crank, rod, valve and combustion). Build a new scene file per topic; do not reuse the same shots every day.

Second example, `airless_tire/` ("This tire can never go flat", 2026-12-23): own `tire.js` (spring tire whose mesh sinks onto rocks
and can keep a dent through a small vertex-shader patch, rubber tire, rim, ground, atom lattice, stretch comparison) and
`film.js`. Its `audio_vo.py` places several interview quotes between narration lines. Uses the same `kit.js`, `shoot.py` and
`index.html`. Real footage was already 1080p there, so frames came straight from ffmpeg (no upscaling needed).
Practical: cut captions at scene changes, keep moving parts above y 1300 so captions stay clear, preview every scene with
`shoot.py stills` before the full render, and never run two heavy jobs at once (2 CPU cores).

Third and fourth examples (2026-12-24): `seatbelt/` ("He stopped from 632 mph on purpose": water-braked rocket sled with spray
particles + inertia-reel retractor cutaway with spool, swinging weight, pawl and ratchet gear) and `hans/` ("A professor invented
this racing collar": belted crash dummy whose head whips forward, HANS yoke + tethers, see-through helmet cutaway, ghost head).
Shared helpers now live in `base.js` (renderer, captions from word counts, labels, chips, stamps, `film()` 4:3 archive window
with the tricolour bar, `doc()` for scanned documents, `nameplate()`/`quote()` for interviews). Generic scripts:
`ext_panel.py` (cut 4:3 panel frames from DVIDS clips, crop away the AFRL watermark with zoom 1.2/cy .3), `audio_vo2.py <dir>`
(reads `cfg.json`: quote holes + gaps), `mix2.py <dir> <seed> '<sfx json>'`. `shoot.py` honours `PORT` so two films can be
previewed at once. Captions are `[text, nWords, highlight]` over the TTS words, so numbers can be spelled for the voice and shown
as digits on screen.

Seventh example (2026-12-28): `seat/` ("This race seat was shaped by his body"): cutaway seat shell whose foam is a heightfield marched
along the shell normal against the driver's capsule distance field, so it swells into the gap and keeps a true imprint of the body;
a shared clipping plane (`DCLIP`) halves shell, foam and driver for the section view; loose-vs-fitted crash comparison. Quote audio can come
from the original track when its music is quiet (see RUNBOOK 2026-12-28). `ext.py` crops 640x360 NASA 360 frames with `cna()`.

Eighth example (2026-12-29): `tunnel/` ("NASCAR used a 1931 airplane wind tunnel"): cutaway of a double-return full-scale wind tunnel
(open test section, lofted semi-elliptical entrance cone/collector, twin spinning propellers + motors, flow particles on two closed
CatmullRom loops) and a stock car (`stockCar` from plate/) on four glowing wheel load cells with streamlines that rise over the roof
profile and a drag arrow. Copy plate/plate3d.js and fan/fan3d.js next to it. Portrait framing tip: raising the camera's look-at
point moves the model DOWN the frame; keep 3D content between y ~350 and ~1300.

Tenth example (2026-12-31): `horsepower/` ("Why engines are measured in horses"): `hp3d.js` has `horse()` (one smooth lathe torso + seg() limbs,
four-beat walk cycle `walk(phase)`), `ginScene()` (horse on a sweep arm winding a rope drum, crate rising past a 1-ft ruler) and `dynoScene()`
(V8 on a stand, crank visible through a shared clipping plane, sliding driveshaft, water-brake absorber cutaway with swirling water, torque arm on a
load cell). Frame 3D shots fast with `camtest.py` (camera override via `window.CO`) before editing camera paths.

Eleventh example (2027-01-01): `burnout/` ("Why drag racers smoke their tires"): `burn3d.js` has `wheel()` (drag slick on a beadlock rim with a tread-heat
glow), `boxScene()`/`setBox()` (rear of a dragster on the starting line: water puddle, spray, smoke sprites, pebbles flung off, fresh-rubber strips, a bleach jug
pouring, engine with headers, flame sprites) and `gripScene()`/`setGrip()` (rubber on an asphalt heightfield: cold rubber rests on the stone tips, hot rubber sinks
into the gaps; cut front face). Its w1.json is a splice of two voice takes plus tightened in-sentence pauses.
