# UMT Campus Ride: notes for agents

A 3D, unofficial tour of UMT Lahore (University of Management and Technology) that runs in the browser. Plain three.js, no framework. Built by Hasnain Muavia.

- Live: https://umt-simulator.vercel.app
- Repository: https://github.com/HasnainMuavia1/UMT-Simulator (public, so never commit secrets or collected emails)
- Pushing to `main` deploys the live site through Vercel. Commit, push or publish only when the owner asks.
- README.md covers the controls, what is modelled, the reference links and the file map. This file covers how to work on the project and what has been done.

## Commands

| Task | Command |
| --- | --- |
| Install | `npm install` |
| Build to `dist/` | `npm run build` |
| Test (routes, controls, three guided tours, Game Mode) | `npm test` |
| Serve locally | `python3 -m http.server 4187 -d dist`, or the `dist` entry in `.claude/launch.json` |

`dist/` is generated and ignored by Git. `build.mjs` bundles `src/play.js`, then inlines it, `src/style.css` and `src/outbreak.css` into `src/page.html`. It also copies the fonts, `portrait.png` and `background.jpg`. Run the build and tests after every change, then look at the result in a browser. The local server answers a POST with 501, so saving an email only works on Vercel. The game still opens.

## Code facts worth knowing

- Coordinates in `world.js` and `play.js` are plan metres. The scene flips X, so a plan point `(x, z)` is at `(-x, y, z)` in three.js.
- `play.js` holds the game loop, input, cameras, sound, onboarding and travel. `clock` is 0 day, 1 sunset, 2 night. `weather` is 0 clear, 1 cloudy, 2 monsoon, 3 fog. `mode` is 0 walk, 1 bicycle, 2 car.
- `monsoon.js` has the rain and flooding, `air.js` the sky and lights, `render.js` the passes and colour grade, `actors.js` the people, bicycle and car.
- `software.js` is the Canvas fallback for devices without WebGL 2. The control test uses it through `?lite`, so shared changes must work there too.
- `world.js` `footing(x, z)` gives the ground height for the player, people, enemies and grenades. Anything raised that people walk on (the SAI stairs, the mosque steps, the Palm Drive footpath) must be added there as well as drawn.
- `world.js` also has the collision boxes (`solid`, `blocks`), the mosque zones (`inMosque`, `privateHall`) and `outsideFree`, which keeps vehicles and Game Mode out of the mosque.
- Browser storage keys: `umt.onboard.1` (opening screen done), `umt.discover.1` (stops found), `umt.sound.1` (`0` means muted), `umt.outbreak.cleared` (Game Mode levels cleared).
- To look at a spot from a fixed camera, build the trailer copy (`node build.mjs` in `trailer/source`), copy `site/index.html` into `dist/` under another name, open it and set `globalThis.__cam=(c)=>{c.position.set(-x,y,z);c.lookAt(-a,b,d)}` with plan coordinates. Delete the copy afterwards.

## What has been done

1. **Opening screen** (`page.html`, `style.css`): responsive from phones to wide laptops. Large name, portrait and a play card.
2. **Bugs**: the current ride stays visible after travelling to a stop, people and cycles no longer run on top of floodwater, flooded ground slows riders, and neighbouring houses no longer overlap.
3. **Realism**: new monsoon, raised footpaths, colour grading and a modern car.
4. **Sound** (`play.js`, car engine in `engine.js`: looped four-cylinder exhaust pulses sped up with rpm, five gears, throttle grit, tyre and wind noise, ignition and lift-off pops): on by default. Browsers block audio before a gesture, so it starts on the first tap or key press, and after the opening screen for new players. It remembers a mute and stops while the tab is hidden.
5. **Background image** (`src/background.jpg`): a clean sunset shot from the game, used for link previews (`og:image`) and the README. The owner chose to keep the opening screen white.
6. **Email saving** (`api/onboard.js`): see below.
7. **Trailer and YouTube thumbnail** (`trailer/`): see below.
8. **Game Mode, zombie survival** (Z or the Game Mode button): ten levels on the outdoor campus, from UMT Greens to Main Gate, with 12 to 75 infected each. Pistol, rifle, shotgun (from level 3) and grenades. Every 12th kill gives up to 18 health and a grenade. Map travel works during a wave and keeps kills, health and ammunition. Touch controls have a move stick and buttons.
   - `survival.js` is the campaign, enemy routes and combat, with no DOM, so `survival.test.mjs` can run it in Node. `outbreak.js` is input, HUD and level screens. `infected.js` draws the infected and weapons from `src/infected.jpg` (prompt in `ART.md`). `disaster.js` adds fires, `decay.js` cracked and damaged surfaces, `horror.js` the synthesised sound effects. Styles are in `outbreak.css`.
   - In Game Mode, A and D go left and right on foot and on both rides (they were reversed before), and riding forward without steering turns the ride toward where you aim. B cycles the ride; 1 to 3 pick guns. `controls.test.mjs` checks the steering.
   - `ruins.js` adds the Game Mode-only damage: rubble at building feet, burnt cars, quarantine checkpoints, fallen lamp posts, blood (fresh splatter where the infected fall) and a red moon. It is drawn only, with no collision. Facade shell holes and soot are in the `stone` shader in `surfaces.js`. `render.js` adds the horror grade (colour fringing, a heartbeat red edge driven by `world.userData.fear`), `horror.js` random distant screams, sirens, bangs and whispers, and the torch stutters when the infected are close.
   - The test plays all ten levels with a simple aiming player, checks losing, retrying, weapons and grenades, travel during a wave at all 41 outdoor stops, and that nothing in the fight enters the mosque.
9. **Jamia Masjid** (`masjid.js`): walkable entrance, courtyard and prayer hall. Shoes come off at the portico. The women's section is screened and closed. Vehicles, Game Mode, enemies and projectiles stay outside.
10. **Buildings**: new SAI front with stairs and two ramps, SS2 / Cohort 2 behind the mosque, a new ILM Office front and SCA at South Gate. README lists the sources.
11. **Render passes** (`render.js`): 4x multisampling (off on phones and in Performance), a bloom from lamps, windows and the sun, sharpening, vibrance and split toning, and a moonlit blue night. Ground light pools under every pole lamp (`halo` in `art.js`). Night floodwater no longer glows.
11. **Performance setting** (time and weather panel): lowers the resolution and turns off shadows, grass blades and reflections. The Canvas fallback always uses it.
12. **UMT Greens edges and Palm Drive** (`greenRim`, `palmWalk` and `palmMedian` in `landscape.js`; `greensWalk` and `median` in `world.js`), from the owner's photos and campus videos:
   - The C Solar and arcade sides have the striped kerb, a shrub bed and three wires on thin stakes on the lawn side. Openings stay at the arcade path and the C Solar crossing at z 6. South Drive keeps its striped kerb and flat paved strip.
   - Palm Drive is a divided road, 13 m wide from x -92 to 57. From Main Gate to x 57 it is a single 7.3 m road with single-arm lights, as the owner asked: the median starts near the C Solar walk and the mosque, not at the gate. From the Greens: a 3 m grey concrete footpath, 34 cm high so people can sit on it, with a thick kerb in short yellow and black blocks and stepped ramps at its ends and the mosque crossing; the left carriageway; a 1.6 m brick-edged hedge median with palms, dark blue double-arm lights and a direction board by the mosque crossing; the right carriageway on the mosque side. Posts about 1.1 m high with three wires run along the grass edge of the footpath. Behind them, the grass strip has shade trees, round clipped shrubs, benches and blue bins. The median palms are 9.6 to 11.8 m tall.
   - The median opens at every junction and zebra crossing, runs from x -89.5, after the Jet 1203 hedge, to x 53.4. The last two entries in `roads` are the 7.3 m stretches at each end. `roads[0]` draws no centre line.
   - The median segments are solid, so cars, routes and Game Mode go round them. The Palm Drive stop now starts on the left carriageway.
   - The fence is drawn only. It does not block walking, so routes and tours are unchanged.
13. **Car engine** (`engine.js`, `src/sound/`): real CC0 Freesound recordings (1985 Ford Mustang idle, Maserati GranTurismo cruise, BMW M6 under load, a starter), cut into seamless loops, crossfaded and pitched with rpm through five gears. Inlined with esbuild's `.mp3` dataurl loader. Top speed 90 km/h, 130 with Shift.
14. **References**: the in-game link lists were removed at the owner's request. `references.js` is only used by `gallery.mjs`.

## Email saving

Pressing "Play the game now" posts to `/api/onboard`. That function sends the address to the owner's Google Form, and the linked private sheet receives a row.

- The form URL and the field id (`entry.…`) are constants in `api/onboard.js`. Deleting or recreating the form's Email question changes the id and breaks saving. Renaming the question is safe.
- The form must stay published, with no Google sign-in, no email collection and no one-response limit.
- Google returns a page for success and refusal alike. A saved response has no `<form` and stays on `/formResponse`. Keep that check.
- If saving fails, the address goes to the Vercel log as `onboard-unsaved` and the player still enters the game.
- Save only on submit, not while someone types.
- Each live test adds a real row. Use an `example.com` address and tell the owner.

## Trailer

Nothing in `trailer/` is in Git yet. The mp4 is 79 MB, over GitHub's recommended 50 MB, so ask before adding it.

`trailer/umt-campus-ride-trailer.mp4` is 52.5 s, 1920×1080, 60 fps, 3,150 frames. The owner's limit is one minute. Everything in it comes from the real game. Nothing was screen-recorded or made with a video generator.

How it works:

1. `build.mjs` makes a separate copy of the game with camera hooks (`__pre`, `__cam`, `__post`, `globalThis.G`). It patches exact strings in `src/play.js` and stops with `anchor …` if one has changed. Update the anchor in `build.mjs` when that happens.
2. `lib.mjs` opens that copy in headless Chrome with a virtual clock, so every frame is exactly 1/60 s however slowly it renders. `clips.js` is the shot list. `cap.mjs` saves the frames.
3. `html/overlay.html` draws titles, timestamps and the progress bar through `draw(frame)`. `html/card.html` is the closing card. `ov.mjs` renders both to PNG.
4. `comp.py` joins the clips, wall of 42 places and overlay. `music.py` synthesises the 120 BPM score in numpy and mixes the effects in `sfx/` (made with the earshot tool). One beat is 30 frames and one bar is 120, so cuts land on the music.
5. ffmpeg encodes in two passes at 12 Mbit/s with AAC audio. The mix targets -13.5 LUFS.

Run these from `trailer/source`:

| Task | Command |
| --- | --- |
| First setup | `./render.sh setup` |
| Re-render some clips | `./render.sh frames gate drive` |
| Titles and closing card | `./render.sh overlay` |
| Check single frames | `./render.sh stills 2430 2900` (saved in `prev/`) |
| Music, join and final encode | `./render.sh video` (overwrites the mp4) |
| Background image | `./render.sh background` (overwrites `src/background.jpg`) |
| YouTube thumbnail | `./render.sh thumbnail` (overwrites the jpg) |
| Everything | `./render.sh all` |

- Needs macOS, Google Chrome, ffmpeg, Node 21+ and Python 3.
- The rendered frames were deleted to save space. `video` needs all of them, so run `frames` and `overlay` first. Allow about 7 GB of disk.
- Re-rendered clips show the game as it is now, so they can differ from the published trailer.
- If timings change, update the clip lengths in `comp.py` (`T` and the 3,150 check), `E` and `B` in `overlay.html`, the range in `ov.mjs` and `render.sh`, and `L` and the hits in `music.py`. `node cues.mjs` prints the `fine`, `pass` and `over` frames for the argument `music.py` takes. The fourth, `under` (the whoosh in the drive clip, 170), was set by hand.

Timeline: 0:00 rain and car, 0:04 Main Gate, 0:08 drive, 0:11 walk, cycle and car, 0:14 monsoon, 0:20 twelve moods, 0:24 flight, 0:28 map, 0:32 places, 0:38 tour and night, 0:44 title, 0:48 closing card.

### Game Mode trailer

`trailer/umt-campus-ride-game-mode-trailer.mp4` is 54 s, 1920×1080, 60 fps, 3,240 frames, 82 MB. It is made the same way as the first trailer, from the real game in the trailer copy. It shows weapons and the infected (this trailer only). It never shows fighting at or in the mosque.

- `trailer/source/z/` holds it. `clips.js` is the shot list of 14 shots. Each shot starts a real Game Mode wave and aims the game's own camera with `aimer()` in `kit.js`. `cap.mjs` saves the frames and each shot's event log (`fire`, `kill`, `lunge`, `blast` and so on, by frame). `build.mjs` exposes the hooks as `globalThis.Z`.
- `html/zoverlay.html` has the titles and the mood labels. The closing card is the owner's `html/card.html`, unchanged. `z/comp.py` joins everything, and its `T` list is the timeline.
- Sound (`z/sound.py`) uses only real CC0 Freesound recordings: the trailer track "Noir Now" by SondreDrakensson for the music, plus guns, growls, hits, explosions, rain, fire and wind. The car uses the game's own engine recordings. Each sound sits on a frame from the event logs, and the music's drop lands on frame 960. It is mastered to -14 LUFS. Credits and the licence check for each sound are in `zaudio/CREDITS.md` and `zaudio/licences.json`. The recordings are in `zaudio/assets/`. Don't commit or publish them on their own.
- It covers all three times of day and all four kinds of weather. The `moods` shot cycles all 12 combinations, and the other shots spread them out.
- Thumbnail: `trailer/youtube-thumbnail-game-mode.jpg` (`html/zthumb.html`), in the approved style: "ZOMBIES AT UMT" and a yellow "GAME MODE", with frame 445 of the trailer behind it.
- Run `z/render.sh all` from `trailer/source`: frames, overlay, sound and video. Game Mode does not play out the same way twice (enemy moves and kills change), so mix the sound from the logs of the same frame capture (`fz/*/log.json`). Never reuse old logs with new frames. The frames and logs were deleted after the encode. `zaudio/soundtrack.wav` is the mastered sound used in the published video.

Timeline: 0:00 moon and the road at Main Gate, 0:05 face to face, 0:07.5 black hit, 0:08 first fight (day), 0:11 rifle in the monsoon, 0:14 the horde (sunset), 0:16 drop and grenade, 0:18 shotgun in fog, 0:20.5 fires, 0:22 bicycle, 0:24.5 car on Palm Drive, 0:28.5 twelve moods, 0:32.5 from above, 0:35.5 level 10 last stand with a slow-motion grenade, 0:43.5 "You survived", 0:45.4 "GAME MODE" title, 0:49.5 closing card.

## Design choices the owner approved

- The closing card follows the owner's site, hasnainmuavia.vercel.app: centred portrait in front of a full-width name, black "HASNAIN", blue "MUAVIA", orange square and badge, "Built by" and "for UMT". Two earlier layouts were rejected, one with a small portrait and one with the face enlarged on the left.
- Keep the portrait large, don't show too much of the suit, and don't alter the photo itself.
- Thumbnail: heavy slanted title with a dark outline, "UMT" in the logo's blue `#244082` on a white box, "IN 3D" in yellow, UMT seal on a white circle. Wide thin lettering and an orange "UMT" were rejected.
- The seal in `trailer/source/html/umtlogo.png` is from Wikimedia Commons (`File:Umt logo.png`) and matches the one on umt.edu.pk. The project is unofficial, so say so wherever the logo appears.
- Fonts: Clash Display, Archivo and Instrument Serif, in `src/fonts`. The thumbnail uses macOS's Avenir Next Condensed.
- The tour, the trailer and the thumbnail have no fighting, shooting or weapons. Weapons exist only in Game Mode, which the owner added in the new edition. It never reaches inside the mosque. Jet 1203 is a parked display aircraft.

## Not tested

- Game Mode on a real phone or tablet, and its frame rate on slow devices.
- The Game Mode trailer was only watched as frames and measured. Nobody listened to it, including on phone speakers. 

- A real phone, and Safari or iPhone sound. Phone layouts were only checked at phone screen sizes in Chrome.
- A full `./render.sh all` from the saved sources. Setup, one clip, the overlays, stills, thumbnail and music were each run on their own.

## Writing for the owner

Use plain, short English. Say what changed, what was checked and what was not.
