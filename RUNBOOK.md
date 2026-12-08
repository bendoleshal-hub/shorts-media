# Weekly Status Shorts — daily runbook

Goal: every day, publish **5 high-quality, fact-checked YouTube Shorts** to the "Weekly Status" channel through Buffer,
built from **real public-domain / Creative Commons footage** (NASA, NOAA, USGS, etc. via Wikimedia Commons),
with an AI voiceover, word-by-word captions, stat callouts, music and sound effects. The owner does not review
videos, so quality and accuracy checks below are mandatory, not optional.

## 0. Setup (every run starts fresh)
1. Attach the repo with push access (`add_repo` owner `bendoleshal-hub`, repo `shorts-media`, access `push`).
2. Clone twice (one at a time):
   - `git clone --depth 1 -b main https://github.com/bendoleshal-hub/shorts-media /home/claude/repo_main` (code + history)
   - `git clone --depth 1 https://github.com/bendoleshal-hub/shorts-media /home/claude/shorts-media` (used only by publish.py)
3. `bash /home/claude/repo_main/pipeline/setup.sh` (installs the Kokoro voice model, ~350 MB; prints `setup ok`).
4. Read `history.json` so no topic or clip is repeated within 30 days.

## 1. Pick 5 topics (trending first)
- Use WebSearch for what people are watching/searching **today**: big science/space/weather/nature news, launches,
  eruptions, storms, eclipses, record events, anniversaries, viral animal/nature stories.
- Each topic must be **filmable with free footage on Commons** (check with `python3 pipeline/commons.py search <terms>`)
  before committing to it.
- Mix formats across the 5: e.g. 2 news-hook explainers ("NASA just…", "This volcano erupted…"), 2 compilations
  ("Most powerful X ever filmed"), 1 curiosity ("What X looks like from space").
- Vary hooks, voices (`am_puck`, `am_michael`, `af_heart`, `bm_george`), music_seed, and categories day to day.
  YouTube penalises repetitive, mass-produced uploads; no two videos in a day should feel like the same template.

## 2. Facts (strict)
- Every number or claim in narration must come from a source fetched **in this run** (prefer NASA, NOAA, NWS, USGS,
  ESA, Smithsonian, major newsrooms). Put sources in the spec's `sources` field.
- Never invent or exaggerate. Hedge estimates ("about", "up to"). If a fact can't be verified, cut it.
- No graphic injury/death footage, no tragedies used as entertainment, nothing political, nothing about real
  private individuals.

## 3. Footage
- `python3 pipeline/commons.py search <terms>` → only lines starting `OK` (public domain, CC0, CC BY, CC BY-SA).
- `python3 pipeline/commons.py sheet "<File:...>" /tmp/x.jpg` then **Read the image** to pick `start` times where
  the action is. The footage must actually show what the narration says.
- Avoid clips with heavy burned-in text/logos, black frames, talking heads, or tiny low-res (<480p) sources.
- Wikimedia rate-limits bursts (HTTP 429). fetch() backs off automatically; if a clip still fails, wait a few
  minutes or pick another clip. Keep total downloads modest (~25/day).

## 4. Spec format (one JSON per video, 20–45 s total)
```json
{"slug": "Most_Powerful_Things_Ever_Filmed",
 "title": "The Most Powerful Things Ever Filmed 🤯 #shorts",
 "description": "One or two lines + a question to drive comments.",
 "hashtags": ["#shorts", "#space", "#science"],
 "category": "28",
 "sources": "NOAA/NWS (lightning), USGS (lava), NASA (SLS thrust)",
 "voice": "am_puck", "speed": 1.22, "music_seed": 7,
 "hook_text": ["MOST POWERFUL", "THINGS EVER FILMED"],
 "outro_text": ["COMMENT", "& FOLLOW"],
 "highlight": ["LIGHTNING", "SUN", "ROCKET"],
 "segments": [
  {"role": "hook", "narration": "...", "clip": "File:....webm", "start": 44.0, "speed": 1.0, "sfx": "rumble"},
  {"narration": "...", "clip": "File:....webm", "start": 0.9, "speed": 1.0, "label": "LIGHTNING", "sfx": "thunder",
   "shake": true, "stamps": [{"text": "50,000°F", "at": 1.0, "size": 170, "color": "yellow", "y": 620}]},
  {"narration": "...", "clip": "...", "start": 30.0, "label": "ROCKET",
   "stamps": [{"text": "", "count_to": 8.8, "fmt": "{:.1f} MILLION LBS", "at": 3.0, "size": 110, "y": 600}]},
  {"role": "outro", "narration": "Which one blew your mind? Comment below, and follow for more!", "clip": "...", "start": 15.0}
 ]}
```
- `speed` < 1 = slow motion, > 1 = time-lapse. `sfx`: none | rumble | thunder | wind | water | lava | rush | impact.
- Optional per segment: `zoom` (default .12), `focus_x`/`focus_y` (0–1 crop position), `credit` override.
- First segment is the hook: 1 punchy sentence, under 3 s, the most dramatic shot. Narration ~2.5 words/sec.
- YouTube categories: 28 Science & Tech, 27 Education, 15 Pets & Animals, 19 Travel & Events, 2 Autos, 24 Entertainment.

## 5. Render and check
`TTS_MODEL_DIR=/home/claude/tts python3 pipeline/render.py spec.json /tmp/out`
→ `/tmp/out/<slug>.mp4` + `/tmp/out/<slug>.json` (title, description with full credits).
Then **check every video**: duration 15–58 s (ffprobe), and extract ~6 frames across it and Read them.
Fix anything wrong (black/blank footage, text overlapping, footage not matching narration) and re-render.
Never post a video that failed a check.

## 6. Publish
1. `python3 pipeline/publish.py /home/claude/shorts-media /tmp/out/*.mp4` → prints one raw URL per video.
2. Buffer (organization "My organization" `6b18300de9d82d1540797a71`, YouTube channel "Weekly Status"
   `6b1830445ead0a865d5bbbc5`):
   - `list_posts` with status `scheduled`: the plan allows **10 scheduled posts**; never exceed it.
   - `get_account` for currentTime; schedule today's 5 at **9:00, 12:00, 15:00, 18:00, 21:00 America/New_York**
     (skip any slot already past; if the run is late, space the rest ≥ 90 min apart, last one by 23:00).
   - For each: `upload_asset` (url, name) → `create_post` with `schedulingType: automatic`,
     `mode: customScheduled`, `dueAt`, `text` = manifest description, `assets: [{video: {id}}]`,
     `metadata.youtube = {type: "short", title, categoryId, privacy: "public", madeForKids: false}`.
3. Append today's entries (date, slug, title, topic, clips used, Buffer post id) to `history.json`, commit to `main`
   and push (`git -c push.negotiate=true push origin main`).

## 7. Report
End with a short summary: the 5 titles, scheduled times, and anything skipped and why.
