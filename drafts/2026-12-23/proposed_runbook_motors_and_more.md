PROPOSED, NOT ACTIVE. Waiting for Ben's OK before any of this goes into RUNBOOK.md or the daily task.

## MOTORS AND MORE (2026-12-23, Ben. READ FIRST. Overrides every section below where they conflict)
The YouTube channel is now **Motors and More** (@Motorsandmoree). It is the same channel Buffer still calls "Weekly Status".
Ben: "Our channel will be focused on automotive and racing knowledge... in depth animations on how parts, and cars, bikes work...
not look like normal AI slop in case YouTube needs to verify the channel for monetization... pull real interviews, videos, and
fun facts related to one topic... easy to understand and made for people of all ages." Goal: 1,000 subscribers through
consistently high quality. Audience: the banner is a blown drag car, a dirt-bike wheel and wrenches, so gearheads, hot-rod, drag
and bike fans, plus curious kids and parents.

**What changed**
- Buffer now gets the best video: **one "how it works" documentary Short per day** (format `explainer`, tag `fmt:explainer` +
  `topic:auto` or `topic:racing`). Quality over quantity: skip a day rather than ship a weak one. The two manual videos a day are
  dropped unless Ben asks for them again. No deep-sea, space or animal videos.
- REVIEW GATE below still applies: save as a Buffer draft, send it to Ben, never schedule it yourself.
- Example: "The blower was invented by accident" (`drafts/2026-12-23/blower/`, code in `pipeline/film/`). Check history.json for
  Ben's verdict on it before copying it.

**Recipe (every item required)**
1. **One part or one idea per video** (blower, differential, clutch, turbo, carburetor, drum vs disc brakes, chain drive, valves...).
   It needs a surprising true story, not only a definition.
2. **A real person speaking, with their own audio**: at least one 2-6 s quote. Public domain only: DVIDS interviews (WebSearch
   `site:dvidshub.net video <topic> interview`; the DVIDS search page itself is blocked from the shell), NASA, Library of
   Congress, Prelinger films. Never TV, podcasts or other YouTubers' clips. Quote people in context: no edits that change the
   meaning, and do not imply they endorse the channel. Transcribe with faster-whisper and clean the voice with demucs
   (`--two-stems vocals`), which also removes any music under it (Content ID).
3. **Real footage and real documents**: the part on a real car, plus historic photos or drawings (Library of Congress HAER/HABS via
   `https://www.loc.gov/item/<id>/?fo=json`). Put the source and year on screen.
4. **In-depth original 3D animation** of the inside of the part: correct moving geometry, a cutaway, labels and arrows. Use the
   three.js kit in `pipeline/film/` (see its README). Never the old flat 2D style.
5. **Facts**: primary sources first. If sources disagree on a date or number, say it in a way that is true for all of them. Label
   legends as stories ("the story goes").
6. **Script**: a 10-year-old should follow it. 90-115 words, 35-45 s, short sentences, one idea per line, no jargon without a
   picture of it. Hook = the part on a real car + the surprise. End on a callback to the story.
7. **Look**: Barlow Condensed, white captions in short phrases with one key phrase in gold (no bouncing single words, no emoji on
   screen), red/white/blue "MOTORS AND MORE" tag top left, source line under it, nothing important below 80 % of the height.
8. **Before sending**: check.py PASS; look at a frame every 0.5 s; transcribe the final mix and compare it with the script.
Description first line: "Follow Motors and More to see how cars, bikes and engines really work." Category 2.
Say plainly in the description that the narration is an AI voice. Ben recording the narration himself would help the monetization
review more than anything else; if he sends a recording, use it.

Used: blower / Roots supercharger (2026-12-23). Interviews found but unused: Tony Schumacher 284624 (more quotes at 303-354 s about
moving 13 semis and 14 race cars), Nick Ienatsch on sport bikes 150904 (low-res), rider-course coaches 597291, Coast Guard drag team
314698 (driver and crew interviews, burnouts), NASA tire engineer Heather Oravec `nasa:Surprisingly_STEM_1080` (airless tires).
Prelinger "Around the Corner" (1937, `ia:Aroundth1937`) explains the differential.

