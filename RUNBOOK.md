# Motors and More (formerly Weekly Status) Shorts — daily runbook

Goal: every day, publish **3 high-quality, fact-checked YouTube Shorts** (one morning run) to the "Weekly Status" channel through Buffer,
built from **real public-domain / Creative Commons footage** (NASA library, Wikimedia Commons, Internet Archive),
with an AI voiceover, word-by-word captions, stat callouts, music and sound effects. The owner does not review
videos, so quality and accuracy checks below are mandatory, not optional.

## MOTORS AND MORE (2026-12-23, Ben. READ FIRST. Overrides every section below where they conflict)
The YouTube channel is now **Motors and More** (@Motorsandmoree). It is the same channel Buffer still calls "Weekly Status".
Ben: "Our channel will be focused on automotive and racing knowledge... in depth animations on how parts, and cars, bikes work...
not look like normal AI slop in case YouTube needs to verify the channel for monetization... pull real interviews, videos, and
fun facts related to one topic... easy to understand and made for people of all ages." Goal: 1,000 subscribers through
consistently high quality. Audience: the banner is a blown drag car, a dirt-bike wheel and wrenches, so gearheads, hot-rod, drag
and bike fans, plus curious kids and parents.

**What changed**
- Ben, 2026-12-23 evening, after seeing the example: "No more deep sea videos. Have Buffer post 1 video per day based off this new
  racing and motor format. Send me 1 other video to upload manually." So: **2 videos a day, both "how it works" documentary
  Shorts on different topics**: one for Buffer (format `explainer`, tag `fmt:explainer` + `topic:auto` or `topic:racing`) and one
  sent to him for manual upload (not in Buffer). Quality over quantity: one excellent video beats two weak ones. No deep-sea,
  space-only or animal videos. The silent trending-sound video is retired.
- REVIEW GATE below still applies: save as a Buffer draft, send it to Ben, never schedule it yourself.
- Approved example: "The blower was invented by accident" (`drafts/2026-12-23/blower/`, code in `pipeline/film/`).

**Ben, 2026-12-24 (after the seat belt + HANS videos): "Fix the pronunciation. And I want some longer clips of cars actually
running down the strip. Do topics for NASCAR, motocross, IMSA, WEC, and F1."**
- **Topic lanes from now on:** rotate NASCAR, motocross/Supercross, IMSA (Daytona 24, Sebring 12, Petit Le Mans), WEC
  (Le Mans 24 and endurance prototypes) and Formula 1. Each video is still one part or idea from that series (e.g. NASCAR
  restrictor plates or the Next Gen car's single lug nut, motocross suspension or holeshot devices, IMSA hybrid prototypes or
  night headlights, WEC Le Mans fuel stints and driver swaps, F1 DRS, halo or brake-by-wire) with a true story, a real interview
  and real footage. Public-domain footage leads: DVIDS military events at Daytona/Sebring/Charlotte/Talladega, COTA US Grand
  Prix flyovers, Supercross/AMA military appreciation nights, NASA aero tests. If no public-domain footage of the series itself
  exists (often WEC/F1), use real documents (patents, rule-book pages, government photos) plus 3D, and say on screen what the
  footage is; never use TV, team or series clips.
- **Longer real driving shots:** at least two shots of cars (or bikes) actually running, 4-6 s each, ideally one in the first
  5 s and one at the end; about a third of the runtime should be real vehicles moving. Prefer continuous shots over 1-2 s cuts.
  DVIDS 314698 (Coast Guard drag racer, 720x406): 103.2-107.6 staged launch, 107.7-115.8 full pass toward the timing board (crop
  out the beer-sponsor board: zoom 1.3, cx .3, cy .85); 720750 49.5-51.4 Funny Car burnout + pass; 840517 46.3-49.9 rocket sled
  launch, 67.9-72.2 sled run into the water brake.
- **Voice:** Everygen `liam` with calmer settings `{speed 1.02, stability 55, style 8, similarity_boost 80, use_speaker_boost true}`
  (the old style 28 sounded off to Ben). Respell names and acronyms the voice gets wrong in the TTS text only, keep the real
  spelling in captions: HANS -> "Hahns device". After every voiceover, run faster-whisper on it and on the final mix; any word
  transcribed as a different word (e.g. HANS -> "hands") must be respelled and regenerated before building.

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

Used: blower / Roots supercharger (2026-12-23, Buffer); airless spring tire / nickel-titanium (2026-12-23, manual, Heather Oravec). Racing fire suit / Nomex (2026-12-24, 3D-only test for Ben, pipeline/film/firesuit). Seat belt retractor / John Stapp rocket sled (2026-12-24, Buffer draft, Jeff Duford AFRL 834398 + AFRL 840517 archive); HANS device (2026-12-24, manual, Tony Schumacher 284624 at 192.6-199.8 s, US Patent 4,638,510 from patentimages.storage.googleapis.com, NHRA 720750, NASCAR 885399). Interviews found but unused: Tony Schumacher 284624 (more quotes at 303-354 s about
moving 13 semis and 14 race cars), Nick Ienatsch on sport bikes 150904 (low-res), rider-course coaches 597291, Coast Guard drag team
314698 (driver and crew interviews, burnouts).
Prelinger "Around the Corner" (1937, `ia:Aroundth1937`) explains the differential.
**2026-12-24 lessons:** (1) Ben uploads approved videos directly on YouTube (Buffer shows them as `via: network`). Before
anything in Buffer goes out, compare scheduled posts with recent network posts; a scheduled copy of a video Ben already
uploaded must go back to drafts (done for the blower on Dec 24) and be flagged to him. (2) The 3D documentary format is the
best performer by far (blower: ~146 views/h, 2.2 % like rate in its first 9 h). (3) US patents are public-domain real
documents (`https://patentimages.storage.googleapis.com/pdfs/US<number>.pdf`). (4) AFRL "Lab To Life" (838281/840517) and
"Tech Museum Series" (834398, 920528) videos carry archive film of Stapp's sleds and crash tests; their music bed is removed by demucs.
Used 2026-12-25: NASCAR restrictor plate (manual, "This plate slowed down NASCAR"; `pipeline/film/plate/`, interview Mike Nelson
from NASA CONNECT "Team Extreme" 2005). No Buffer video that day: the seat belt draft was still waiting for Ben.
**2026-12-25 lessons/leads:** (1) NASA-produced education TV (NASA CONNECT, Destination Tomorrow, SCI Files) on the Internet
Archive is public domain (metadata `rights: Public Domain`, creator NASA LaRC) and has real racing people talking about parts:
`ia:NasaConnect-Tess-Nascar` (Penske engine shop 2005: Scott Corriher on engine building, Matt Borland crew chief on the dyno,
Mike Nelson on restrictor plates, Don Miller on power-to-weight; skip its TV race clips). sources.py refuses these items because
the license field is empty, so download `https://archive.org/download/<id>/<file>.mp4` directly after checking `rights`.
`ia:NasaDestinationTomorrow-Dt12-Naca` (2004): Richard Whitcomb on testing ideas in a wind tunnel; NACA drag cleanup (Wildcat +45 mph).
(2) Idea with sources ready: NASCAR teams tested in NASA Langley's 1931 Full-Scale Tunnel under Old Dominion University (first
car test April 1997, about 35 of 50 Cup teams by the late 1990s; NASA SP-2014-614 "Cave of the Winds" pp. 421-425; HAER VA-118-A
photos at loc.gov/item/va1794 incl. P-38 and twin fans; NASA photo LRC-1959-B701_P-00336 Mercury capsule in the tunnel).
(3) Crash reconstructions in 3D: keep the impact inside the scene (not on the cut) and keep the action inside the fenced stretch.
Used 2026-12-26: motocross single rear shock (manual, "Why dirt bikes have one rear shock"; `pipeline/film/monoshock/`, interview Hunter Yoder
from the USACRC safety PSA, DVIDS 1014449, + US Patent 3,877,539). No Buffer video that day: the seat belt draft was still waiting for Ben.
**2026-12-26 lessons/leads:** (1) DVIDS 1014449 (Hunter Yoder, 2026, 1280x720) is the best motocross source so far: real jumps, a Supercross
stadium start, berm and whoops shots; his bike is a four-stroke, so do not pair it with two-stroke topics. (2) Jeremy McGrath Q&A on DVIDS
143137 (2009, 720x480, PD): safety quotes ('I don't go out on the track without my knee braces, my boots, my helmet' at 131.6-138.6 s;
'I've crashed my bike hundreds of times' at 355.7 s) and PSA 143128. (3) Idea with sources checked but not made (needs real two-stroke footage):
the two-stroke expansion chamber and Ernst Degner's 1961 defection from MZ to Suzuki (Kaaden's MZ 125 first to 200 hp per litre; Suzuki's
first world title, 50cc 1962; sources disagree on details, see Wikipedia/MCN/Motor Sport/Autosport). (4) The patent text itself is a great
plain-words source for 'why' (US 3,877,539 explains the twin-shock problem). (5) Buffer metrics: 3D documentaries ~48-50 views/h vs 25 for flat
explainers, like rate 1.8-2.0 % vs 0.4-0.8 %.
Used 2026-12-27: downforce + 1978 Brabham fan car (manual, "Could this race car drive on the ceiling?"; `pipeline/film/fan/`, interview Les McTaggart from NASA's
2008 "How NASA Technologies Influence Indy Car", `ia:NASA_Aeronautics_Design_Tech_Clip3_HD`). No Buffer video that day: the seat belt draft was still waiting for Ben.
**2026-12-27 lessons/leads:** (1) NASA "LAUNCHPAD"/NASA 360 videos on the Internet Archive are public domain and have racing people on camera: McTaggart (IndyCar
aero, molded seats, crash data used for Orion seats, 'IndyCar has data for every crash since 1996'), IndyCar drivers on the HANS device and safety (180-260 s);
`ia:RSS_276642main_nasa360-3-640` (NASA 360 ep. 3, 2008, 25 min: IndyCar + NASCAR tech, not yet transcribed). These files have BURNED-IN CAPTIONS and include
IndyCar TV race clips: crop/mask the captions and use only the NASA-shot garage/interview shots. (2) Commons API returned HTTP 429 all morning; plan for no Commons
photos. (3) Fan-car facts: sources split on 'banned' vs 'withdrawn'; all agree Brabham withdrew it after one race, the win stood, and it never raced in F1 again.
(4) Buffer metrics: growth flattens after ~24 h (blower +139, HANS +122 views in the last ~29 h), so daily cadence matters most; 3D like rates 2.0-2.6 %.
Used 2026-12-28: driver-molded foam seat + NASA asking IndyCar for crash data for Orion (manual, "This race seat was shaped by his body"; `pipeline/film/seat/`,
interviews Marco Andretti + Les McTaggart from NASA 360 ep. 3 `ia:RSS_276642main_nasa360-3-640`, US Patent 5,643,513, NASA NTRS 20100029923 slides). No Buffer video that day: the seat belt draft was still waiting for Ben.
**2026-12-28 lessons/leads:** (1) `ia:RSS_276642main_nasa360-3-640` (NASA 360 ep. 3, 2008, 640x360, rights Public Domain, NO burned-in captions) is transcribed: Tony Kanaan
(2004 IndyCar champion) 586-594 s 'never going to be 100% safe', HANS talk 606-621 s; Marco Andretti (lower third at 636 s) 632.9-635.0 'we have the seats molded to us',
'the cars are meant to disintegrate' 637.7-643 s; McTaggart seat quotes 462.9-480.6 s; NASA-shot b-roll: empty cockpit seat 463-466 s, Kanaan being strapped in
467-470 s; 474-480 s is TV crash footage (avoid). Penske engineer ('Ken', Dr.) at 1320-1375 s on 45 % scale models + wind tunnel; NASCAR cockpit up to 160 F and
Shuttle thermal insulation (narration 1283-1318 s) = ready lead. (2) NASA NTRS 20100029923 "Occupant Protection at NASA" (2010) has slides 'IRL Risk' (2003-2008,
570 crashes) and 'NASCAR Risk' (4015 impacts); title page shows Orion art. (3) demucs can smear short words: if whisper on the mix mishears a quote, use the original
audio when the music under it is >15 dB down (check vocals vs no_vocals RMS), and transcribe quotes with the `medium` model. mix2.py now ducks music to 0.2 under quotes.
(4) faster-whisper here fails on file paths (PyAV 'metadata_errors'); pass a numpy array read with soundfile.
Used 2026-12-29: NASCAR teams in NASA Langley's 1931 Full-Scale Tunnel / aerodynamic drag (manual, "NASCAR used a 1931 airplane wind tunnel"; `pipeline/film/tunnel/`,
interview Dr. Kent Day, Penske Racing technical director, NASA 360 ep. 3 at 1334.70-1337.45 'we'll take these full cars and we'll blow them in a wind tunnel'). No Buffer video that day: the seat belt draft was still waiting for Ben.
**2026-12-29 lessons/leads:** (1) NASA 360 ep. 3 (`ia:RSS_276642main_nasa360-3-640`): Kent Day lower third at ~1236 s; his 'We've done it at Langley' at ~1338.6 may be the HOST's question ('You've done it at Langley?'), so it was NOT used; NASA-shot b-roll of a NASCAR car in the Full-Scale Tunnel at 1337.07-1342 (inside a red frame graphic: crop 320x240 at 230,40); 45 % scale-model quote 1320.7-1328.0; carbon-monoxide helmet filter (1242-1276) and NASCAR cockpit heat / Shuttle insulation (1283-1318) are narration-only leads. (2) NASA SP-2014-614 "Cave of the Winds" (nasa.gov/sites/default/files/files/Cave_of_the_Winds.pdf, 12 MB, text via pypdf) is a primary source for the tunnel: largest in the world 1931 (p. ix), two 4,000-hp motors, 25-118 mph (p. 19), Buffalo drag cleanup 1938 (p. 97), Mercury capsule 1959 (p. 242), first car test April 1997 with a NASCAR Monte Carlo driven by Mike Wallace, 35 of 50 NASCAR teams (pp. 422-423, its photos there are ODU's: do not use). Its embedded photos are only ~415 px. (3) images-api.nasa.gov works from the shell (`/asset/<id>` -> `~large.jpg` or `~orig.tif`): LRC-2011-00039 (inside the tunnel looking at the twin fan exits), LRC-1959-B701_P-00336 (capsule). loc.gov `?fo=json` returned non-JSON today. (4) DVIDS 885399 was taken May 26, 2023 (not 2024): wide Charlotte oval with cars 196-208 s (4K, crop zoom 1.55). 1008503/1008504/1008508 (Coca-Cola 600 2026) and 957823 (Darlington) have NO racing on track. 874005 41.9-44.4 = cars crossing the Daytona start line behind the fence (used at 0.72x).
Used 2026-12-30: turbocharger + Sanford Moss's 1918 Pikes Peak test (manual, "Turbos were tested on a mountain"; `pipeline/film/turbo/`, real audio from Team Dunnit drag racing,
U.S. Coast Guard DVIDS 314698 at 137.90-142.36 s, unnamed speaker over b-roll, + US Patent 1,413,418 (Moss, filed 1919)). No Buffer video that day: the seat belt draft was still waiting for Ben.
**2026-12-30 lessons/leads:** (1) DVIDS 314698 (Coast Guard 'Drag Race II', 2009, 720x406, PD; video PO3 Stephen Lehmann) is a twin-turbo New Edge Mustang: turbos close-up 64.5-70.5 s (static),
front burnout 120.8-122.5, launch 103.0-107.7, pass 107.7-113.3 (crop zoom 1.3 cx .3 cy .85). Named on camera: driver Carlton Thompson 96.3-101.9 'The best thing you have for safety is the driver
knowing to let off the gas' (good for a safety topic); MK2 Jeff Dunn 32-88 s (track prep, dew, 'came close to the wall'); the speed quote at 135.6-144 is over b-roll and its speaker is NOT identified,
so label it 'Team Dunnit drag racing' only; 'It ran 171 miles an hour, which is a career best' 200.6-206.9 by an unnamed man in a black 'Team South' shirt. (2) Small words in field audio
(an/per, in/at) transcribe differently between whisper models and demucs/raw: put ellipses in the on-screen quote instead of guessing a word. (3) Turbo facts: summit output with turbo 356 hp (GE,
Wikipedia) vs 377 hp 30-s peak (Smithsonian, Hagerty), sustained 313; without 230; Liberty sea-level rating 400 vs 420; say 'more than 350'. NASA image GRC-1944-C-03814 (NACA supercharger
research) caption says GE developed it after a 1917 NACA request. (4) turbo3d.js has a reusable `turboModel()` (volutes, wheels, shaft, clipping-plane cutaway, exhaust/air flow particles)
and a mountain + 1918 truck rig scene. Captions over bright 3D scenes need shade(1000,1920,.85) to stay readable.
Leads not yet used: AFRL 838281 (same as 840517), DVIDS 314698 Coast Guard drag racer interview (4.6 s eighth-mile, 171 mph), 284624 Schumacher
quotes on "13 semis, 14-plus race cars" logistics, NASA Dryden truck-aerodynamics photos EC75-4724 / E81-38096 (no interview found yet).

Used 2026-12-31: horsepower + engine dyno (manual, "Why engines are measured in horses"; `pipeline/film/horsepower/`, interview Matt Borland, crew chief for Ryan Newman, NASA Connect
`ia:NasaConnect-Tess-Nascar` 73.95-76.98 s on camera + 93.58-96.45 s voice; LoC 1856 James Watt portrait 90713896). No Buffer video that day: the seat belt draft was still waiting for Ben.
**2026-12-31 lessons/leads:** (1) `ia:NasaConnect-Tess-Nascar` is now fully transcribed (word timings in history): Scott Corriher (President, Penske-Jasper Engines) 1-66 s on parts testing and data sets;
Borland at the dyno 67-117 s (66-77 on camera with lower third; 78-85 real dyno screen with the rpm counter climbing 6,400-7,400; 90-97 is a NASA cartoon of an exploding car: use the audio only); Mike Nelson
restrictor plate 118-162 (used 12-25); Don Miller (President, Penske Racing South) power-to-weight 163-197 ('the first place to start, Ryan, is by cleaning out your trunk' 194-197) = lead for a weight/power-to-weight video.
(2) DVIDS 989890 (1st Cavalry Division Horse Cavalry Detachment, taken 2025-12-11, 1080p, PD): cantering riders close 477-482 s, group gallop 490-494 s, grazing horse ~100-110 s. (3) loc.gov `/pictures/search/?q=...&fo=json`
works from the shell (the newer loc.gov `?fo=json` did not); images at tile.loc.gov `...<id>v.jpg` (~820x1024). Commons API still HTTP 429. (4) `pipeline/film/camtest.py out t '[[cam],[target],fov]' ...` renders
one frame with a camera override (`window.CO`, honoured by `R3()` in horsepower/film.js): much faster than editing paths to frame 3D shots. Portrait framing of a long horizontal rig: view it diagonally from
~(9,5.5,15) rather than side-on. (5) hp3d.js has a reusable `horse()` (lathe torso, walk cycle via `walk(phase)`), `ginScene()` and `dynoScene()` (water-brake cutaway, load cell, clipping plane).

Used 2027-01-01: burnouts / water box / bleach box / Garlits fire-burnout story (manual, "Why drag racers smoke their tires"; `pipeline/film/burnout/`, interview MK2 Jeff "Dunnit" Dunn,
U.S. Coast Guard crew chief, DVIDS 314698 75.20-77.98 + 80.62-82.88 on dew making the track lose grip, + US Patent 5,137,069 "Drag Racing Tire"). No Buffer video that day: the seat belt draft was still waiting for Ben.
**2027-01-01 lessons/leads:** (1) Burnout facts: sources split on whether heat or cleaning is the main reason (say both); bleach: Connell Miller first tried it in summer 1969, Ivo heard of it from M&H's Marvin
Rifchin (say "late 1960s, some racers"); Garlits AND Ivo each claim the first fire burnout (attribute: "according to Don Garlits"); NHRA banned traction compounds at national events (NHRA 2009, no year);
no source dates bleach -> water. The Goodyear "about 400 degrees after a burnout" quote (RACER) has no unit: do not use. (2) DVIDS 720750 (Nellis/NHRA Las Vegas, 1024x576): Funny Car burnout 47.35-50.4
(cut to grandstand pass 50.4-51.6), slick + wheel close-up 5.75-6.6, gas-mask warm-up crew ~38-42; its internal timestamps differ from contact sheets, so check frames with `-ss` before `-i`.
(3) whisper hears "Garlits said" as "Garlett set": avoid a name followed by a word starting with its last sound. (4) whisper on a full mix can skip a whole quote (VAD); transcribe the quote window
separately. (5) burn3d.js has reusable `wheel()` (drag slick on a beadlock rim, tread heat glow), `boxScene()` (rear of a dragster on the starting line: water puddle, spray, smoke sprites, pebbles,
rubber strips, bleach jug pour, engine + headers, flame sprites) and `gripScene()` (rubber on an asphalt heightfield, cold vs hot conform, cutaway front face).
Leads not yet used: Don Miller power-to-weight ('cleaning out your trunk', NASA Connect 194-197 s), Carlton Thompson 96.3-101.9 'the driver knowing to let off the gas' (DVIDS 314698), US 5,137,069 text on
"tire shake" (sidewall wads up when the tread sticks too hard) = lead for a wrinkle-wall slick video.

Used 2027-01-02: power-to-weight + NASCAR minimum weight / Alex Bowman's 2024 Charlotte Roval weight DQ (manual, "Knocked out for being too light"; `pipeline/film/weight/`, interview Don Miller,
President, Penske Racing South, NASA Connect `ia:NasaConnect-Tess-Nascar` 191.28-197.60 s). No Buffer video that day: the seat belt draft was still waiting for Ben.
**2027-01-02 lessons/leads:** (1) Bowman facts: NASCAR never said how light the car was, only that it missed minimum weight beyond the 0.5 % (~17 lb) allowance; do not say "2 pounds". Logano was reinstated
and won the 2024 title (AP, NASCAR.com). Cup minimum weight now depends on a driver-weight bracket (3,385-3,545 lb without driver, On3 2025): say "about 3,400". Other weight DQs: Justin Haley COTA 2024 (17th), Riley Herbst Roval 2025.
(2) Modern, verifiable news stories (NASCAR.com/AP) are quicker to fact-check than history legends. (3) weight3d.js: `raceScene()` (two stock cars, same engine poking through the hood with a glow ring, weight
stack strapped to one trunk; an overhead chase cam `look([m-7.5,12,-.45],[m+1.2,0,-.45],38)` shows the gap growing) and `scaleScene()` (raised scale pads, one see-through with a glowing load cell, ramps, car rolls on).
`ct.py out <scene> t '[cam,tgt,fov]'` renders one scene at a time (window.SCN). (4) Don Miller's quote 187.5-191.3 ("If you want a fast car, you want a good power to weight ratio") is over TV race clips + in-car: audio only.
(5) Backlog: 10 finished videos not yet public; Buffer shows no new network upload since 2026-12-24.
Leads not yet used: Carlton Thompson 96.3-101.9 'the driver knowing to let off the gas' (DVIDS 314698), US 5,137,069 'tire shake', Jeremy McGrath DVIDS 143137 safety gear quotes (motocross boots/knee braces), LoC Look Magazine Sebring photos (1959, 1968; loc.gov pictures 2016714709, 2016719138) for an IMSA/Sebring topic.

## 0. Setup (every run starts fresh)
1. Attach the repo with push access (`add_repo` owner `bendoleshal-hub`, repo `shorts-media`, access `push`).
2. Clone twice (one at a time):
   - `git clone --depth 1 -b main https://github.com/bendoleshal-hub/shorts-media /home/claude/repo_main` (code + history)
   - `git clone --depth 1 https://github.com/bendoleshal-hub/shorts-media /home/claude/shorts-media` (used only by publish.py)
3. `bash /home/claude/repo_main/pipeline/setup.sh` (installs the Kokoro voice model, ~350 MB; prints `setup ok`).
4. Read `history.json` so no topic or clip is repeated within 30 days.

## 1. Learn from performance
1. Buffer `list_posts` (channel "Weekly Status", status `sent`, `includeMetrics: true`, sent in the last 21 days, page through all).
2. For each post compute: views, likes (reactions), comments, hours since sent, **views per hour of age**
   (age capped at 72 h), and like rate = likes / views. Match each post to `history.json` by Buffer post id to get
   its `format`, `topics`, `hook`, `voice`, `duration`.
3. Rank formats and topics by median views (only buckets with ≥ 3 posts count as evidence). Write the table and
   conclusions to `analytics.json` (`updated`, `posts`, `by_format`, `by_topic`, `winners`, `losers`, `plan`).
4. Plan for today: **~70 % of videos exploit** the best-performing formats/topics/hook styles (new angles, never
   re-uploads or near-copies), **~30 % explore** new formats/topics. Retire a format/topic after 6+ posts that sit
   in the bottom third. Until 20 posts have ≥ 48 h of data, stay mostly in explore mode.

## 2. Pick up to 3 topics (trending first)
- Use WebSearch for what people are watching/searching **today**: big science/space/weather/nature news, launches,
  eruptions, storms, eclipses, record events, anniversaries, viral animal/nature stories.
- Follow the plan from step 1. Each topic must be **filmable with free footage** (step 4) before committing to it.
- Never repeat a topic used in the last 30 days (`history.json`) unless it is a clear winner, and then only with new
  footage and a new angle.
- Mix formats across the day's videos: e.g. a news-hook explainer ("NASA just…"), a compilation ("Most powerful X ever
  filmed"), a curiosity ("What X looks like from space").
- **Use waiting drafts first.** Buffer drafts that are verified and still timely fill slots before new renders; only
  render as many new videos as there are slots left. Delete nothing; drop a draft from consideration if its facts went stale. A draft whose history.json entry has `needs_remake: true` must be re-rendered (ElevenLabs voice, current
  music) and its Buffer asset replaced before it is scheduled.
- Vary hooks, voices (see Voice rules), music_seed, and categories day to day.
  YouTube penalises repetitive, mass-produced uploads; no two videos in a day should feel like the same template.

## RACING & AUTO (2026-12-22, Ben: "focus the next shorts on racing and auto, three a day: 2 manual and one on Buffer; include a video from this new format". READ FIRST: overrides CHANNEL IDENTITY "Deep Sea Weirdos", OPENING RULES' lane rule, Daily extra and Test week where they conflict)
**Lane:** every new video is racing or automotive: IndyCar, NASCAR, F1, drag racing, land-speed records, and how cars work
(engines, fuel, tires, brakes, aero/downforce, turbos, EVs, safety tech, car history). No more deep-sea videos; the
deep-sea posts already queued in Buffer (through Dec 25) stay. history.json `topics` must include "racing" or "auto".
Description first line: "Follow for one wild racing fact a day." Category 2 (Autos & Vehicles) or 28. Buffer tags
`fmt:<format>` + `topic:racing` or `topic:auto` (create missing tags).

**VOICE-CUT LESSON (2026-12-22):** the transcribers (Parakeet/Whisper) often drop spoken numbers and report them as a 'pause' (e.g. 'about [two hundred fifty-three] acres' showed as a 0.7 s gap). Never cut a 'pause' that sits next to a number, and if trim_edit warns that a kept edge 'falls on voiced audio', undo that cut. After any voice cut, re-caption and confirm every number in the script is heard back (captions reading '33' or 'to 20' instead of '253'/'220' means a word was clipped).

**REVIEW GATE (2026-12-22, Ben: "Send me the next ones for review"):** nothing goes public without Ben's OK.
- The Buffer video is created with `create_post` + `saveToDraft: true` (same text, asset, metadata, tags; no dueAt), never
  scheduled by the run. Put the proposed slot (from the posting-limit rules) in the notification and in history.json
  (`status: "draft for review, proposed slot <ISO>"`). Ben approves by scheduling the draft in Buffer, or by replying in
  the run's session; only then schedule it at that slot (or the next valid one).
- Send all three videos with SendUserFile (proactive) and one PushNotification: "3 videos ready for review", each
  title, what it shows, the proposed Buffer slot, and where to approve.
- Next run: read Buffer drafts. A draft Ben scheduled counts as a sent/scheduled post for the slot rules; an
  unapproved draft stays a draft (do not delete it, do not make a second Buffer video for the same slot; mention it
  again in the notification).

**Three videos a day:**
1. **Buffer (1 post, the posting-limit slot rules below are unchanged: >= 24 h 15 min after the previous Buffer post):**
   an **animated explainer** in the new format (`format: "explainer"`, `anim: true`). Model:
   `drafts/2026-12-22/race_fuel/` ("Race cars can't use normal gas", Ben: "These are great").
2. **Manual A (SendUserFile, Ben uploads):** a narrated real-footage racing/auto fact Short (`format: "fact"`), 20-30 s.
3. **Manual B (SendUserFile, Ben uploads):** the silent trending-sound racing/auto Short (`sound_pairing`, as in
   "Daily extra"), on a different topic from 1 and 2.
   One PushNotification for both manual videos: titles, descriptions to paste, the sound + 2 backups for B, and: upload
   them after the day's Buffer post has gone out, at least 1 h apart. If Buffer posts start failing with the daily-limit
   error, say that the manual uploads probably count toward the same cap and propose spacing.

**Animated explainer recipe (every step required):**
- Idea: one "why/how" question about racing or cars a 13-year-old would want answered, that can be SHOWN with moving
  parts (fuel/knock, why slick tires grip, downforce, turbo, pit-stop fueling, brakes glowing, restrictor/air, gears).
  Verify every fact from pages fetched today; hedge numbers; no claim without a source.
- Script: 80-95 words, 25-30 s, 8-10 lines, each line one visual claim; hook line over the best real footage; payoff line
  over real footage; every technical line gets its own animation scene showing the exact part named in the line
  (label the part on screen). Numbers appear as gauges/counters/stamps inside the scene.
- Animations: copy `pipeline/anim/race_fuel_engine.html`, keep its helpers (bg, label, pill, engine cutaway, gauge,
  drum) and write new scene functions in the SCENES table timed to the voice's word timings (scene local time = word
  time - scene start). Canvas 1080x1920, backgrounds bright enough for check.py (frame mean >= 35/255: keep the bg
  lightness as in the template), key content between 5 % and 73 % of the height, nothing important in the 59-65 % Y
  caption band. Preview stills first: `python3 pipeline/anim/render_anim.py page.html 0 /tmp/x 1.0 3.5 ...` and Read
  them; then render `python3 pipeline/anim/render_anim.py page.html <secs> anim.mp4`. Simplified but technically
  correct; the description says "original animations made for this video; simplified diagrams, not to scale".
  Never use other people's animations or diagrams (copyright / CC BY-SA share-alike).
- Real footage, copyright-safe only: `dvids:<video id>` in sources.py (U.S. military public domain; refuses pages
  without "PUBLIC DOMAIN"; adds the DoD non-endorsement and trademark lines to the description). Find ids with
  WebSearch `site:dvidshub.net video <event> B-roll` (Indy 500, Coca-Cola 600, Daytona, NHRA, Grand Prix). Used so far:
  1008379 (Indy 500 2026 B-roll, 4K: race start, pit lane, cars on track, Shell sign), 926542 (IndyCar GP 2024,
  vertical), 885399 (Coca-Cola 600 2023) / 1008503 / 1008504 / 1008508 (Coca-Cola 600 2026), 957823 (Darlington), 964265/964267 (Indy
  500 2025, mostly ceremony). Also NASA (wind tunnels, aero), Commons PD / CC BY with credit. Never TV broadcasts,
  series/team YouTube clips, TikTok/Instagram clips, film/game footage. Skip shots dominated by a sponsor ad, a driver
  cut-out or a TV leaderboard.
- Voice: if the Everygen connector is in the session, Everygen `generate_voiceover` voice `liam`
  `{speed 1.14, stability 34, similarity_boost 80, style 24, use_speaker_boost true}` (1 credit), then one `edit_media`
  call: `trim` keeping each sentence (first word - 0.03 s to last word + 0.07 s) + `voice_fx` `viral`. Otherwise
  ElevenLabs James as before (skip if < 1,000 characters left), otherwise the Chatterbox/Kokoro fallback.
- Music: the original beat only (`engine.make_music(T, seed, [], zeros)` -> wav; a different seed each day). Never an
  instrumental of a commercial song from any library (Content ID).
- Assembly, path A (Everygen connector present): upload local files with `prepare_generation_input_upload` (curl PUT) +
  `complete_generation_input_upload`; `open_edit` 9:16 + `open_edit_preview`; footage on track 0 (crop each 16:9 clip on
  its subject: x = (0.5 - centre) * full width, clipLeft/clipRight in %); animation pieces on track 1 as separate trims
  of the one file (one per scene/sub-scene, 1-frame overlap so no gap); VO `role: voice`; music `role: music` volume 11
  with a dip to 2 before the payoff and a swell to 16 on it; effects: full-length clarity-grade, radial-zoom-hit on the
  hook, red-flash (+ metal impact sfx) on the danger line, zoom-snap on the key number, zoom-out-drop on the payoff;
  `caption_edit` style `arial-bounce` with the script, `restyle_edit_captions` maxDuration 0.8 + yPercent 62,
  captionEdits gold/red/cyan on 10-15 key words; `check_edit` (workflow faceless; the long_shot flag on animation
  pieces is expected); export, `get_edit_render` qa ok, download, `python3 pipeline/check.py <mp4>` PASS, frames
  every ~1.5 s. Project to copy settings from: `cmxyti7w92zmeqo28ys5sz681`.
  Path B (no Everygen): local `render.py` spec; animation scenes as segments/shots with `"clip": "file:/path/anim.mp4"`
  and `start` = scene start, footage shots `dvids:<id>`; voice ElevenLabs as usual; `check.py --spec` PASS.
- Title: the question or claim in 3-6 words + emoji + #shorts ("Race cars can't use normal gas 🏁 #shorts").

**Idea bank (verify before use):** why race tires are slick (no tread) on dry tracks; how downforce presses an IndyCar
into the track; why pit crews change tires in seconds; why NASCAR engines rev so high; turbo vs naturally aspirated;
why brakes glow red; why drivers weave to warm tires; how a HANS device protects the neck; why drag cars do burnouts;
what a restrictor plate does; how regenerative braking works in EVs; why race cars have no doors (NASCAR).
Used: race fuel / octane / knock and tires/slicks (Ben uploaded both himself on YouTube, Dec 22 and Dec 23, so both Buffer drafts are duplicates, never schedule them); IMS infield size; Coca-Cola 600 length; flyover timed to the anthem (2026-12-23, manual A); NASCAR display car craned onto USS Carl Vinson + Naval Base Coronado race (2026-12-23, manual B).
More DVIDS ids (2026-12-23): 874005 (Thunderbirds 2023 Daytona 500 B-roll, 1080p: cockpit, formation overhead, jets over the tower; NASCAR cars behind a fence at 41-44.7 s), 996808 (Thunderbirds at Daytona 500 2026, 1080p: radio spotters atop the speedway, formation at 50-53 s), 1011735 (4K: display car craned onto USS Carl Vinson), 1012062 (vertical NASCAR San Diego recap, many glitch/text effects: usable 12.3-14.7, 18.4-19.5, 27.6-29.3 s). Local renders with an Everygen voice: set the spec's `voice_credit` (render.py otherwise credits ElevenLabs).

## OPENING RULES (2026-12-19, Ben asked why nothing has gone viral, then "so fix it". Overrides everything below where they conflict)
Diagnosis: 42.5 % stayed to watch; most Shorts stall at ~500-750 views (the first test audience). The first 2 seconds are the job.
1. **The claim must be VISIBLE.** The hook states something the viewer can see happening in that same shot ("This fish flies
   underwater" over flapping fins), not a label, a category or a negation ("isn't actually a shark"). Pick footage first, then
   write the hook from what it shows. If no clip shows the claim, pick another animal.
2. **Motion in the first second.** Open mid-action (turning, flapping, striking, fleeing). Never open on a still animal unless
   nothing else exists; then use three shots in the hook line, ~1.1 s each, `zoom` .18.
3. **Two or three shots in the hook line**, each bright and instantly readable as a creature. No dark/abstract shape first.
4. **No clutter during the hook:** the renderer hides the series badge until line 2. Keep it that way.
5. **Opening strip check (required):** `ffmpeg -t 3.2 -i out.mp4 -vf "fps=3.2,scale=240:-1,tile=10x1" -frames:v 1 open.jpg`, Read it.
   FAIL if neighbouring frames look identical, anything is blurry, or the animal leaves the frame. Also check the WHOLE
   video every 1.2 s for NOAA title/end cards (one slipped through in siphonophore at ~17 s).
6. Score 3 hooks per video on: visible? surprising? understood by a 13-year-old with no context? Keep the best.
- Renderer bug fixed 2026-12-19: the push-in on `shots` never moved (ffmpeg crop size is evaluated once), so still animals
  looked frozen. It is now applied in the overlay pass; per-shot `zoom` (default .1) works.
- Posting cap evidence fits 1 Buffer post per ROLLING 24 h: space every slot >= 24 h 15 min after the previous one.
- **Decision rule:** judge the deep-sea lane after 10 posts on stayed-to-watch; if it isn't beating 55 % (Flamingos), propose a
  new lane to Ben. Do not change lanes before that.

## CHANNEL IDENTITY: "DEEP SEA WEIRDOS" (2026-12-16, Ben: "aim on one topic, shorten the scripts, more visually engaging, fun to watch". READ FIRST. Overrides every section below where they conflict)
**Why this lane.** Studio data (Ben's screenshots 2026-12-16): people who get past second 3 watch 64-70% of a
Short, but 45-64% swipe in the first second and every Short has a cliff at ~3-4 s, exactly where our scripts used to
put a "context" line. Animals are the best topic (median ~710 views; Flamingos 1,213; mountain lions 1,544), space is
the worst (median 490; Zero-G got 20). Deep-sea creatures are animals at their most "wait, what?", look like nothing
else in the feed, and NOAA Ocean Exploration has hundreds of bright public-domain HD clips on the Internet Archive that
download reliably (Wikimedia Commons has returned HTTP 429 for days). One lane also tells YouTube who to show us to,
and gives a viewer a reason to follow (0 follows from 1.5K views so far).

**Topic:** only deep-sea and weird ocean creatures (squids, octopuses, sea spiders, siphonophores, hagfish, anglerfish,
chimaeras, deep-sea sharks, isopods, jellies, crabs, worms). No space, weather, film, vehicles or land animals in
Buffer posts or the trending-sound extra. history.json `topics` must include "deep-sea".

**Series identity (every video):** `"series_tag": "DEEP SEA WEIRDOS #<n>"` (n = previous highest + 1 in history.json;
#1 glass squid, #2 sea spider, #3 siphonophore). Description first line (render default): "Follow for a new deep-sea
weirdo every day." Title: the claim in 3-6 plain words + one emoji + #shorts ("This isn't one animal 🪼 #shorts").
Buffer tags `fmt:fact` + `topic:deep-sea`. Category 15.

**Script format (fixes the 3-second cliff):**
- 15-22 s total, 4-5 lines, `"line_gap": 0.12`. Every line is a new surprise; if a line only explains, cut it.
- Line 1 (0-3 s): the claim, spoken from frame 0 and in `hook_text`. Name the animal inside the claim
  ("This sea spider breathes through its legs."), never in a separate setup line.
- Line 2 must start before 3.5 s with a NEW shot and the next "wait, what?" fact. NEVER "It's a ___, found ___ deep
  off ___" there. Depth/location only as a stamp, if at all.
- Lines 3-4: escalate; numbers get a stamp. Last line: a one-word question ("Would you hold one? Yes or no.").
- Same fact rules as always: every claim from a page fetched today; hedge; no invented facts.

**Visual format:**
- Frame 0: the animal big (fills a third or more of the frame), sharp and moving. No blurry ultra-close-ups, no empty
  water, no title cards. On 720p sources keep `punch` <= 1.3.
- A new shot every 1.8-3 s: give each line 2 (max 3) `shots`. At least 2 clips, ideally 3, 8+ shots per video.
- NOAA clips contain title cards, burned-in captions, interview "talking heads" and end cards. Check a frame at the
  start and end of EVERY shot and move `start` off any of them. A talking head or burned-in caption on screen means
  re-render.
- Stamps: max ~18 characters, size 84-120; check they fit the width on the frame grid.
- Gate 7 frame check: frames every ~1.2 s; all must show the animal large and clear.

**Name card (Ben 2026-12-16: "include the name and background of the animal"):** every video has
`"name_card": {"name": "SEA SPIDER", "lines": ["Not a true spider", "About 1,300 species"]}`. It pops in big right
after the hook (during line 2) for ~3.8 s, then stays as a small name tag under the series badge for the rest of the
video. Lines: 1-2 short background facts (what group it belongs to, how many species, where/how deep it lives, size),
each from a page fetched today and listed in `sources`, max ~30 characters each. Background goes ON SCREEN, not into
the narration: a spoken background line at 2-4 s is exactly where viewers left (Studio data).

**Footage quality gate (Ben: "make sure the clips are high quality and easy to track"):**
- `check.py` now FAILS any shot from a source under 720p, and any shot whose effective resolution (source height /
  punch) is under 650 lines (e.g. 720p zoomed more than 1.1x). It WARNS under 900 lines. Prefer 1080p+ clips (most
  NOAA "video-shorts-ex17xx/ex19xx" items are 1080p; many "video-playlist"/"okeanos-explorations" items are 720p, so use
  those at `punch` <= 1.1). Aim for most of the screen time to come from 1080p sources.
- Easy to track: keep the same animal centred through a line (2 shots per line, each >= 1.8 s; no shot where it
  leaves the frame, is out of focus, motion-blurred, or is a tiny speck). Reject blurry ultra-close-ups even from
  1080p sources. The frame check (every ~1.2 s) must show the animal sharp, centred and large in every frame.

**Footage:** first `python3 pipeline/sources.py search ia "noaa <animal>"` (items `ia:noaa-oe-video-...`, public domain;
the description gets "NOAA does not endorse this video." automatically). Then other NOAA/NPS items on the Internet
Archive, then Commons. Merge duplicate credit lines into one ("- Sea spiders (expedition A; expedition B) - NOAA Ocean
Exploration, Public domain (Internet Archive)").

**Idea bank (check footage + facts before committing; NOAA IA footage seen 2026-12-16 marked *):** hagfish slime and
knots* (facts fetched 2026-12-16 from NHM/Smithsonian/NatGeo, re-verify; dive09 clip 720p good, dive01 is 360p; avoid
"Eel Attacking Hagfish", which is NIOZ footage), chimaera "ghost shark"*, Greenland shark (lifespan)*, bluntnose sixgill
shark*, batfish / "pizza fish" walking on its fins*, sea pig*, cock-eyed squid (one big eye, one small)*, bigfin squid*,
dumbo octopus* (used as the 2026-12-16 trending-sound extra; wait 30 days for Buffer), helmet jellyfish*, red
jellyfish*, giant isopod, yeti crab, bone-eating worms, anglerfish*.
Used: glass squid (#1), sea spider (#2), siphonophore (#3), chimaera "ghost shark" (#4, 2026-12-17). Sea cucumbers used as the 2026-12-17 trending-sound extra. Giant isopod (#5, 2026-12-18). Goosefish/anglerfish used as the 2026-12-18 trending-sound extra. Whiplash squid (#7, scheduled 2026-12-24). Helmet jellyfish used as the 2026-12-21 trending-sound extra. Basket star (#8, scheduled 2026-12-25). Cockeyed squid used as the 2026-12-22 trending-sound extra. More NOAA IA footage seen 2026-12-22: bigfin squid (ex2107, 720p, dark blue water), swimming crinoid (ex1504, 1080p), Dana octopus squid (ex1705, 1080p but only ~3 s usable), Greenland shark and pram bug (360p, unusable).

**Formats in the lane:** the weird-fact Short is the default (1 per Buffer slot while the cap is 1/day). When 2/day
returns, slot 2 = a ranking in the lane ("Ranking Weirdest Deep-Sea Creatures"); rankings were our best format
(median 724). The daily trending-sound extra stays, in the same lane.

**Honest expectations (tell Ben, don't oversell):** with 1 post per day and ~600-1,500 views per Short, a million
views by Christmas is not reachable through volume. It needs one Short to break out, which only happens when "stayed
to watch" gets near 65-70%. Judge the format on stayed-to-watch per Short (ask Ben for Studio screenshots), not views.

## Quality system (2026-12-13; read this first, it overrides older guidance where they conflict)
Goal: Shorts that can reach millions. What we know (research 2026-12-13, see "Research notes" below): YouTube shows a
new Short to a small test audience and widens it only if that audience **chooses to watch instead of swiping**; then
watch-through, replays, likes, shares and comments decide how far it goes. YouTube says it is now favouring original
content and cutting reach for re-uploads. Our channel: 42.5 % stayed to watch (target **70 %+**), ~600 views per Short.
The biggest faceless Shorts channels win with **visual "what if"/explainer scenes** (3D/illustrated), mysteries, and
oddly satisfying or surprising moments, not with plain archive clips. Every video goes through these 8 gates; record
the scores in history.json (`scorecard`).

**Gate 1: Idea score (pick only ideas scoring ≥ 16/20).** Score 1–5 each:
- Curiosity gap: would a stranger *need* to know the answer? ("Why do octopuses have 3 hearts?" 5; "Octopus facts" 1)
- Emotion: awe, laughter, shock or "no way" (not just interesting).
- Visual payoff: can we SHOW it big, bright and moving (footage, or an illustration for the impossible shot)?
- Broad appeal: works for anyone in the US/UK aged 13–65 with no background knowledge.
Write 3 candidate ideas per slot, score them, keep the best. Timely news gets +2 when it's in the news today.

**Gate 2: Fact sheet.** Every claim with its source URL fetched today. Hedge estimates. No claim, no line.

**Gate 3: Beat sheet (20–35 s; the research's sweet spot is about 25–35 s, our data says shorter is safer: aim 22–30 s).**
1. HOOK (0–2 s): the most surprising claim, spoken from the first frame AND on screen (`hook_text`), over the most
   striking visual. First spoken word within 0.5 s. Use one of: bold claim ("Octopuses have three hearts."), curiosity
   gap ("This fish is older than the Titanic."), visual shock (the payoff shot first), direct question.
2. CONTEXT (1 line): just enough so a stranger follows (where/what/why it matters). Use a context overlay (below).
3. ESCALATION (2–3 beats): each beat adds a new "wait, what?" fact AND a new visual. Never two lines on one shot.
4. PAYOFF: the most satisfying fact or the best shot.
5. LOOP: the last line hands back to the first ("…and that's why it needs three hearts.") or asks a one-word question.
Write 3 hook variants and pick the strongest; the title is a 2–6 word version of the hook.

**Gate 4: Shot list (better media).** One shot per beat, 2–4 s each, ≥ 5 shots per video, at least 3 sources/clips.
Priority of media:
1. Real footage that shows the thing happening (PD/CC: NASA, Commons, Internet Archive), framed big (`punch`, focus).
2. **Illustrations for shots that can't be filmed** (inside an animal, scale comparisons, "what if" scenarios, history
   reconstructions): generate with **Canva `generate-image`** (`aspectRatio: PORTRAIT_9_16`, "stylized 3D
   illustration … no text, no watermark") or ElevenLabs `creative_generate_image` (~190 credits, competes with voice
   credits: max 1 per video on the free plan). Use as `"clip": "url:<image url>"`; the renderer adds a slow push-in.
   Mark it: segment `"credit": "AI illustration"` and `"ai_note": "<what it shows>"` (listed in the description).
   Practical notes (tested 2026-12-13): ElevenLabs images come back 1280×720 landscape whatever the prompt says, so
   write the prompt with the subject **centred and filling the middle third** (the 9:16 crop keeps the centre), and
   use the `master_url` (full PNG) from creative_get_flow_run_status, not the preview webp. Canva's generate-image only
   hands back a small preview here, so prefer ElevenLabs for stills unless a full-size Canva export is available.
   Best use: the hook frame or the one "impossible" shot (inside the body, scale, what-if); real footage for the rest.
   Never generate realistic footage of real events, real people or news; illustrations only, and keep them
   scientifically faithful to the fact sheet. Set `metadata.youtube.isAiGenerated: true` only when an AI image is
   photorealistic (YouTube requires disclosure of realistic synthetic media).
3. Real photos (Commons/NASA) with push-in, for things that don't move.
**Context overlays** (stamps): every number gets a stamp ("130 YEARS", "25% OF BODY WEIGHT"); add one comparison
that makes it concrete ("= 40 BURGERS A DAY" only if the math is verified); a where/when badge for news.

Several shots under one voice line: give the segment `"shots": [{...first shot: start/punch/focus/dur...},
{"clip": ..., "start": ..., "punch": ..., "focus_x": ..., "focus_y": ...}]` (last shot fills the rest; credits switch
per shot). Full worked example: `pipeline/example_quality_spec.json` (mantis shrimp, 2026-12-13).

**Gate 5: Script & voice.** Writing standard + ElevenLabs (section below). Read the full script aloud in your head at
2.5 words/s; cut anything that doesn't add surprise.

**Gate 6: Render & automated checks.** `pipeline/check.py` PASS.

**Gate 7: Scorecard (all must be YES, else fix and re-render):**
- Frame 0 shows the hook text over a striking image; spoken hook starts ≤ 0.5 s.
- Every shot (frames every ~1.5 s) shows its subject large and clear; no empty water/sky, no dark frames.
- A new shot at least every 4 s; the visual matches the line being spoken.
- Captions match the spoken words; no typos; grammar clean.
- Every number on screen is in the fact sheet.
- 20–35 s; the ending loops or asks a one-word question.
- Title ≤ 6 words, matches the video, no clickbait the video doesn't deliver.
- Credits complete (footage, AI illustrations, voice).

**Gate 8: Packaging & learning.** Title, description (follow line first, question, credits), hashtags (3–5 specific),
tags in Buffer. Log `scorecard`, `hook_type`, `media_mix` (footage/illustration/photo counts) in history.json so the
weekly review can see which hook types and media mixes win.

**Research notes (2026-12-13).** Official/attributed: seed audience then widen/taper on "viewed vs swiped away"
(YouTube Shorts product lead Todd Sherman, Creator Insider, 2023, via outlierkit.com); no posting quota or "ideal
length" in the system (same); delete-and-repost is treated as spam (same); Shorts views count from first play since
2025-03-31, old metric kept as "engaged views" (YouTube Help 10059070, via everpop.app). Vendor benchmarks (treat as
rules of thumb): 70 %+ viewed-vs-swiped is strong, < 50 % stalls (gyre.pro, virvid.ai); best-performing Shorts
cluster around 25–35 s (toptal.com, citing Piktochart/Resourcera); top faceless channels are 3D/illustrated
scenario and explainer formats (taletok.io list: Zack D. Films 29M subs, NYKentertain, Zeck Felms, The Paint
Explainer). Most numeric claims in these sources are unverified; trust our own Studio data over them.

## Growth plan (2026-12-12, from YouTube Studio; overrides older format guidance below where they conflict)
Studio, last 28 days: 8.0K views, 20.9 h watch time (~9 s per view), **42.5 % stayed to watch / 57.5 % swiped away**,
95 % of views from the Shorts feed, 2 subscribers. Almost every Short stalls at ~600 views (the feed's first test
audience). The only ones that went further were **single jaw-dropping facts with a short, curious title**:
"LA Just Opened a $114 Million Bridge… for Mountain Lions" 1.5K, "Honey never expires" 1.3K, "Venus is old?" 1.1K.
Rankings (~620 views, 65.9 % average viewed) do no better or worse than news. Goal: get stayed-to-watch above 60 %.
- **YouTube allows only 2 posts per day on this channel. Make 2 videos a day, not 3**, and put the saved time into
  better footage and hooks.
- **Daily mix:** (1) a **weird-fact Short**: one true, surprising, verified fact about animals, space, food or the human
  body (format `fact`; "Honey never expires" style). (2) Alternate days: a timely **animal/nature news** Short with a
  concrete number, or a **ranking** (animals first; space/rockets second).
- **First frame = the hook.** The most striking shot of the whole video goes first, mid-action. `hook_text` is required
  for non-ranking videos: 2 lines, ≤ 4 words each, stating the surprising claim ("HONEY NEVER" / "EXPIRES"). It is on
  screen from frame 0. Never open on a slow pan, title card, logo, dark frame or establishing shot. The spoken hook says
  the claim within 1.5 s.
- **Length 20–35 s** (see Quality system; rankings: 5 clips × ~3–4 s). Cut every word that doesn't add surprise; no outro segment.
- **Loop:** the last line should lead straight back into the opening (end on the question the hook answers, or a
  half-finished sentence the first line completes).
- **Titles:** ≤ 6 words, curious, plain ("Venus is old?", "Honey never expires", "This fish is 130 years old").
  Emoji optional, keep `#shorts`.
- **Comments:** end with a prompt answerable in one word or a number ("Would you eat it? Yes or no").
- **Subscribers (2 from 9.3K views):** add "Follow for one wild fact a day." as the description's first line. Keep the
  channel's topics consistent (animals, space, nature facts) so a follow makes sense.
- **Footage check:** reject any clip that is dark, grainy, black-and-white or < 720p in the 9:16 crop. One weak clip is
  where viewers swipe.

## Voice, sound and "fun" rules (2026-12-12, after Ben: "voiceover mispronounces words, lots of static, clips need to be more entertaining and fun")
**Voice (fallback only: Kokoro/Chatterbox)**
- Kokoro now runs through **misaki** pronunciation (installed by setup.sh); abbreviations, units, %, °F and $ amounts are
  expanded automatically (`engine.normalize`). Still write narration the way it should be *spoken*: "December 13", not
  "Dec. 13"; avoid rare names/acronyms or spell them phonetically. If the render log prints
  `pronounced via espeak fallback` for a word, reword or respell it.
- `speed` 1.0–1.08 (hard cap 1.1; faster slurs words). Voices: `af_heart` (default, clearest), `af_bella`, `am_michael`,
  `am_puck`. Rotate, but never at the cost of clarity.
- **Script like a person, not a textbook:** short lines, second person, one playful line or joke per video, pauses for
  effect ("Every. Single. Day."), end on a question people can answer in one word.

**Voice = ElevenLabs (from 2026-12-13; one-week test, Ben's decision)**
- Every narrated video uses ElevenLabs through its connector: voice **"James - Natural, Conversational, Warm"**
  `c1rY2UegY9FCAFayo2PO`, model `eleven_v4`. Steps per video:
  1. `account_get_usage` once per run; remaining = character_limit − character_count. Skip ElevenLabs if remaining
     < 1,000 and say so in the notification (free plan = 10,000 chars/month, ~330 per video).
  2. `creative_create_flow` (name "Weekly Status <date>"), then one `creative_generate_speech` per narrated segment
     with that flow_id, `generations_count: 1`. **Never re-call a generation to retry** (it charges again).
  3. Poll `creative_get_flow_run_status` (all session_ids) until all_completed. For each segment copy the media `url`
     into the spec as `"vo_url"` and its `words` as `"words": [[text, start, end], ...]`. The renderer downloads the
     audio, uses it instead of local TTS, times the captions from the real words, and adds "Voice: ElevenLabs" to the
     description.
  4. Listen-check substitute: compare each line's duration with its text (≈2.3–3 words/s). Flag anything far off.
- If the ElevenLabs connector isn't in the session or credits are short: `bash pipeline/setup_chatterbox.sh` and render
  normally (Chatterbox fallback, natural but less polished); if that fails, Kokoro runs automatically. Tell Ben which
  voice was used.
- **Licence:** the ElevenLabs free plan doesn't include commercial use. Before the channel is monetized Ben must be on a
  paid plan (Starter or higher). Mention it in the weekly summary until he confirms.

**Writing standard (every script)**
- Write the whole narration as one paragraph first, then split it into segments. Read it back: it must be grammatical,
  in complete sentences, and each line must lead into the next ("Why a rock?" → "They use it as a hammer…" → "And they
  need a lot of shells, because…"). Fragments only for a deliberate punchline.
- Use contractions and everyday words (it's, they're, don't). No textbook phrasing, no filler ("Did you know that…").
- Check: subject-verb agreement, tense consistency, no repeated words in adjacent lines, numbers written the way they're
  said, names spelled the way they're pronounced. Fix before generating audio (audio costs credits).

**Sound**
- (2026-12-13, Ben: "still a ton of static; don't be afraid to have music or a beat") The music generator now makes a
  clean, clearly audible beat (kick, tonal clap, soft tonal shaker, bass, pad, pluck arp, 96-112 bpm) with **no noise
  sources at all**, smooth note edges and a 7 kHz low-pass. Voice lines get 12 ms / 45 ms fades so trimmed lines don't
  click. The music sits clearly under the voice (not buried). Never add white-noise hats, snares, whooshes or noise sfx.
  After rendering, check the spectrogram (`ffmpeg -i out.mp4 -lavfi showspectrumpic=s=1200x500:scale=log spec.png`
  and Read it): no regular vertical lines up to 19 kHz (clicks) and no constant haze across the top (hiss).
- No noise beds: `water`/`wind`/`rush`/`rumble`/`lava` sfx are now OFF (they were heard as static). Use `impact` (clean
  low boom) only on a real hit, launch or splash. Music is the cleaned-up generator; voice sits clearly on top.

**Fun, entertaining clips**
- Every video uses **at least 3 different clips** (ideally 2+ sources) and **cuts every 2–4 s**. No single-clip videos.
- Each shot must show **something happening**: an animal doing something funny or surprising (rolling, diving,
  grabbing, sliding, fighting, playing), a launch, a splash, a collapse, a slow-mo peak. Reject static aquarium/zoo
  shots, slow pans, talking heads, distant tiny subjects.
- **Frame the subject big.** Free footage is usually wide: use `punch` (1.2–1.8 on 1080p+, up to 2.0 on 4K) and set
  `focus_x`/`focus_y` from where the subject actually is. Grab a gridded frame at the segment's start time to measure it.
  Convert source position (cx, cy as 0–1) to focus with wf = 0.316/punch, hf = 1/punch (for 16:9 sources):
  focus_x = (cx − wf/2)/(1 − wf), focus_y = (cy − hf/2)/(1 − hf), clamped 0–1. `"focus_x": "auto"` (motion tracking)
  exists but fails on water/reflections; only use it for land/sky shots and still check the frames.
- After rendering, read frames every ~1.5 s: **the subject must be clearly visible and large in every one.** If an animal
  leaves the frame or dives, change `start`, `focus_x` or the clip, and re-render.

## Funny and fail formats (added 2026-12-13, Ben: "funny compilations, fail compilations, anything really popular")
Other people's viral fail/funny clips and game footage are copyrighted and count as "reused content", so they are out.
These versions use footage we're allowed to use and are proven crowd-pleasers. Use the **ranking template** (header +
list) with short labels, or a fact Short, always with our own narration or on-screen commentary:
1. **Silent-movie stunts & slapstick** ("Ranking Craziest Silent-Movie Stunts", "This stunt nearly killed him"):
   Buster Keaton, Harold Lloyd, Charlie Chaplin, etc. Only US films **published in 1930 or earlier** (public domain in
   2026). Internet Archive items like `ia:steamboat-bill-jr-1928-tmdb25768`, `ia:the-cameraman-1928-by-buster-keaton`,
   `ia:safety-last-final_202506`. Footage audio is stripped anyway; prefer plain transfers over branded "restored"
   editions (those can trigger Content ID claims); never use `youtube-`/`y2mate` rips; no cartoon characters. Verify
   stunt facts from fetched sources (film histories, museum/archive pages).
2. **Early flying-machine and invention fails** ("Ranking Worst First Flying Machines"): public-domain newsreels on
   Wikimedia Commons / Internet Archive (e.g. `File:First flights in aviation history.ogv`).
3. **Rocket & test fails** ("Ranking Biggest Rocket Fails"): NASA / U.S. military public-domain footage.
4. **Animal bloopers**: CC-licensed animal clips where something clearly goes wrong (slips, misses, splashes).
- Low-res archival footage (< 480p) is allowed for pre-1960 films; keep `punch` ≤ 1.2 and check sharpness.
- **Video-game glitches are not supported**: we can't record gameplay here and others' clips aren't ours. If Ben records
  his own gameplay (from a game whose publisher allows monetized videos), put the files in the repo's `incoming/` folder
  and the run can cut them into ranking Shorts.
- Test week mix: Buffer slot 1 = weird fact (ElevenLabs voice); slot 2 rotates funny/fail ranking → animal news →
  ranking; the trending-sound extra suits the funny/fail formats best.

## Daily extra: one Short for Ben to upload with the day's top trending sound (added 2026-12-12)
Besides the 2 Buffer posts, every run makes **one extra video that is NOT posted through Buffer**. Ben uploads it himself
in the YouTube app and adds the day's top trending sound there (Buffer can't attach YouTube sounds).
1. **Find the top sound.** WebSearch + fetch for current Shorts sounds (e.g. trendingsongsnow.com chart, YouTube Charts,
   articles dated this week). Prefer sounds that are trending on **YouTube Shorts** specifically; TikTok-only charts
   are a weaker signal. Note the source and date. Pick the top sound that fits a fact/ranking video (upbeat, instrumental
   or a clear beat drop; skip sad ballads and anything with explicit lyrics). Name 2 backups.
   Ben's own YouTube app shows the best list (Studio → "Trends for you", with Shorts counts); on 2026-12-12 it showed
   "Jingle Bell x Brazzilian" (Monkippu, 1M Shorts) and "Boom Clap" (Charli xcx, 705K Shorts).
2. **Make the video** with `"sound_pairing": true` (see `pipeline/example_sound_pairing_spec.json`): no voice, no music,
   silent audio track; every fact on screen via `hook_text` (from frame 0) and `stamps`; 12–20 s; a cut every
   2.5–4 s so it rides any beat. Same fact rules (verified today) and footage rules as everything else. Its topic must
   differ from the day's 2 Buffer videos. Run `pipeline/check.py` with `--spec` (silent audio is allowed in this mode).
3. **Deliver it:** `SendUserFile` (status `proactive`) with the .mp4, then `PushNotification` with: the sound (title,
   artist, where it's trending, source/date), 2 backup sounds, the title, the description (with credits) to paste,
   and how to sync it ("start the sound at its hook/drop; the text changes every ~3 s"). Tell Ben to **upload it after
   that day's second Buffer post has gone out**, because a manual upload may count toward the channel's daily limit.
4. Log it in history.json with `"run": "manual-sound"`, `"sound": "<title - artist>"`, `"buffer_post": null`.

## Test week 2026-12-13 → 2026-12-19 (re-evaluate on 2026-12-20; ElevenLabs voice on test from 2026-12-13)
Goal: double weekly views. Ben is verifying the channel (may lift the daily cap). Each day:
- Buffer slot 1: a **Deep Sea Weirdos** fact Short (see CHANNEL IDENTITY). Slot 2 (only if the cap allows 2/day): a deep-sea ranking. Funny/fail, space and news formats are retired.
- Extra: the **trending-sound** video above.
- In history.json record for every video: `format`, `duration`, `hook_text`, `title_words` (count), `topics`,
  `sound` (extra only), `first_frame_ok: true` (from check.py). That lets the re-evaluation compare formats, lengths,
  hooks and voiced vs trending-sound fairly.
- Every video must pass `python3 pipeline/check.py <mp4> --spec <spec>` (exit code 0) **and** a visual frame check
  before it's posted or sent. Fix WARN lines where possible.

## Main format: "Ranking … Moments" (adopted 2026-12-10, modelled on RankZilla's strategy)
Owner asked to follow the RankZilla channel's strategy (1.8M subs; top Shorts 31M–86M views). What they do: a black header
"Ranking **Best/Funniest/Craziest** (red) **X** (yellow) Moments", numbers 1–6 down the left, 5–6 fast clips (3–5 s each),
each slot filled with a 1–3 word label + emoji (or a score like "2/10") as its clip plays, slots filled out of order with
#1 saved for last, no outro. **We copy the strategy, never their videos.** Their clips are other creators' viral videos;
reposting those is copyright infringement and "reused content" that YouTube refuses to monetize.
- **Use this format on alternate days** (see Growth plan) (`"template": "ranking"`, see `pipeline/example_ranking_spec.json`);
  the 3rd stays a trending news/explainer/curiosity Short.
- Footage only from the sources in section 4 (public domain / CC). Good fits: rocket tests and launches, ISS zero-g
  moments, aircraft (NASA Armstrong), lightning/tornadoes/hurricanes (NOAA/NASA), eruptions (USGS), wildlife (NPS/USFWS
  on Commons), slow-motion science. People-fail comedy isn't available under free licences, so don't fake it.
- Spec fields: `rank_header` (two lines of [text, color] runs), per segment `rank`, `rank_label` (1–3 words),
  `rank_emoji`, optional `rank_color`; `narration` may be "" with an explicit `dur` (seconds).
- Keep one short spoken line per clip with a verified fact (the added value that keeps the channel monetizable);
  20–35 s total. Order segments so the reveal goes out of order and #1 is last; end #1 with a comment prompt
  ("What's your number one?").
- Every clip must be strong on its own: bright, clear action in the 9:16 crop. Skip dark or empty footage (check frames).
- Titles: "Ranking <Adjective> <Topic> Moments <emoji> #shorts". Vary the adjective and topic; no two ranking videos
  in the same week on the same topic. Don't copy RankZilla's "DON'T CHECK THE SOUND" caption unless the audio
  really delivers something; titles and captions must match the video.
- Format tag: `fmt:ranking`.

## YouTube monetization guidelines (always)
- The Partner Program rejects "inauthentic" (mass-produced, repetitive) content and reused content without added
  value. Every video needs its own script, angle, footage edit, stat callouts and research. Rotate hooks,
  voices, music seeds and topics; the two daily ranking videos share the series header but must differ in topic,
  adjective and footage, and the third video uses a different format.
- Original commentary and verified facts are the added value — never post a bare clip.
- Advertiser-friendly only: no graphic injury or death, disasters framed with respect, no shock thumbnails/titles,
  no misleading claims ("you won't believe" is fine, false facts are not).
- Titles must match the video. No clickbait that the video doesn't deliver.
- Always keep footage credits in the description. Not made for kids. No fake "leaks" or AI-faked real events.

## 3. Facts (strict)
- Every number or claim in narration must come from a source fetched **in this run** (prefer NASA, NOAA, NWS, USGS,
  ESA, Smithsonian, major newsrooms). Put sources in the spec's `sources` field.
- Never invent or exaggerate. Hedge estimates ("about", "up to"). If a fact can't be verified, cut it.
- No graphic injury/death footage, no tragedies used as entertainment, nothing political, nothing about real
  private individuals.

## 4. Footage
Sources, in order of preference (`clip` prefix in the spec):
1. **NASA Image and Video Library** `nasa:<nasa_id>` — `python3 pipeline/sources.py search nasa <terms>` (space,
   Earth from orbit, launches, weather from space, aircraft). Public domain; never imply NASA endorsement.
2. **Wikimedia Commons** `File:<name>` — `python3 pipeline/sources.py search commons <terms>` (nature, weather,
   volcanoes, animals, NOAA/USGS/NPS footage).
3. **Internet Archive** `ia:<identifier>` — `python3 pipeline/sources.py search ia <terms>`. Only items that are
   clearly the uploader's own work or government footage; skip `youtube-…` re-uploads unless the channel owner is
   the creator, and skip anything that looks like TV, film, music videos or sports broadcasts.
- Only results marked `OK`. If one source is rate-limited or down, use another — never stop the run for it.
- `python3 pipeline/sources.py sheet "<clip>" /tmp/x.jpg` then **Read the image** to pick `start` times where the
  action is. The footage must actually show what the narration says.
- Files over 400 MB are refused automatically (hour-long broadcasts); pick shorter clips.
- Avoid clips with heavy burned-in text/logos, black frames, talking heads, or tiny low-res (<480p) sources.
- Wikimedia rate-limits bursts (HTTP 429). fetch() backs off automatically; if a clip still fails, wait a few
  minutes or pick another clip. Keep total downloads modest (~25/day).

## 5. Spec format (one JSON per video, 20–45 s total)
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

## 6. Render and check
`TTS_MODEL_DIR=/home/claude/tts python3 pipeline/render.py spec.json /tmp/out`
→ `/tmp/out/<slug>.mp4` + `/tmp/out/<slug>.json` (title, description with full credits).
Then **check every video**: `python3 pipeline/check.py /tmp/out/<slug>.mp4 --spec spec.json` must PASS (exit 0;
it checks size, length, dark/frozen frames, first-frame hook, audio, title/description rules), and extract ~6 frames
across it, including the very first frame, and Read them.
Fix anything wrong (black/blank footage, text overlapping, footage not matching narration) and re-render.
Never post a video that failed a check.

## 7. Publish
1. `python3 pipeline/publish.py /home/claude/shorts-media /tmp/out/*.mp4` → prints one raw URL per video.
2. Buffer (organization "My organization" `6b18300de9d82d1540797a71`, YouTube channel "Weekly Status"
   `6b1830445ead0a865d5bbbc5`):
   - `list_posts` with status `scheduled`: the plan allows **10 scheduled posts**; never exceed it.
   - **Posting limit (confirmed 2026-12-09): Buffer refuses a YouTube post if 3 posts already went out on this channel in
     the previous 24 hours** ("daily posting limit for this channel has been reached"). Posts sent directly on YouTube
     probably count too. So: max **3 posts per rolling 24 h**.
   - **Also (seen 2026-12-11): Buffer refuses a 3rd post scheduled on the same calendar day in ET** ("maximum number of posts YouTube
     allows in a day (2)"). So at most 2 scheduled posts per ET day; if the 3rd slot lands on the same ET day, move it to 07:00 ET next day (still ≥ 24 h 15 min after its predecessor).
   - `get_account` for currentTime. `list_posts` (statuses sent + scheduled) and take the 3 most recent sent/scheduled
     times T1 ≤ T2 ≤ T3. The 3 new slots are **T1 + 24 h 15 min, T2 + 24 h 15 min, T3 + 24 h 15 min** (use `sentAt` when
     sent, else `dueAt`). If a slot is earlier than now + 30 min, use now + 30 min (then re-space the rest ≥ 60 min apart
     and still ≥ 24 h 15 min after their predecessor). If a slot falls between 00:00 and 07:00 ET, move it to 07:00 ET (or
     later, keeping ≥ 60 min spacing). The 15-minute margin matters: Buffer sends ~1 min late, so exactly 24 h is too soon.
   - Before finishing, `list_posts` with status `error`: if any post failed with the daily-limit message, reschedule it
     to the next valid slot instead of leaving it failed, and notify the owner.
   - For each: `upload_asset` (url, name) → `create_post` with `schedulingType: automatic`,
     `mode: customScheduled`, `dueAt`, `text` = manifest description, `assets: [{video: {id}}]`,
     `metadata.youtube = {type: "short", title, categoryId, privacy: "public", madeForKids: false}`,
     and `tagIds` for its format and topic (`list_tags`; create missing tags named `fmt:<format>` / `topic:<topic>`,
     formats: fact, sound, ranking, compilation, news, record, curiosity, top5, explainer).
3. Append today's entries (date, run, slug, title, format, topics, hook, voice, duration, clips, buffer_post) to `history.json`, commit to `main`
   and push (`git -c push.negotiate=true push origin main`).

## 8. Report
End with a short summary: the titles and scheduled times, what the analytics said (morning run), and anything skipped and why.
