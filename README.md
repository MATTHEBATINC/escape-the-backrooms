# Escape the Backrooms — Online Co-op (1–4 players)

One Node service serves the game and relays players over WebSocket.

## Run locally
    npm install
    npm start          # http://localhost:3000
Open it in two browser tabs, click "Join / create room" in each (same code).

## Deploy on GitHub + Render
1. Create a GitHub repo and upload every file in this folder (not `node_modules`).
2. On render.com: New → Web Service → connect the repo. Render reads `render.yaml`
   (or set: Build `npm install`, Start `node server.js`, Free plan).
3. When it's live, open your `https://<name>.onrender.com` link. Share it plus a room code.

Notes: the free plan sleeps after ~15 min idle, so the first visit can take up to a minute.
`npm test` runs the server/client networking test.

## Voice chat
When you join a room the game asks whether to turn on your microphone (your browser then shows its own
Allow/Block prompt). If it's blocked, the game shows how to fix it and a Try again button. "Listen only" lets you
hear others without a mic. Press V to mute/unmute.

Voice is relayed through the game server (no WebRTC/NAT problems), so it works on Render for everyone.
Players hear each other louder when close, quieter when far (silent past ~30 units or on another level).
Monsters hear your voice: talking is about as loud as walking, shouting about as loud as sprinting.
Needs the https page (Render provides it).

## Controls
WASD move · Shift sprint · C (hold) crouch · Space jump · E interact · F flashlight · V mute mic · Q / E balance on the pit beams (Level 0).
Jumping costs a little stamina and is loud (landing is louder) — monsters can hear it. Crouching is quiet.

## Developer mode
Open the game with `?dev=1` on the end of the link (e.g. `https://your-app.onrender.com/?dev=1`) or `#dev`
to show a red "DEV: skip level" button in the top-left. Press `]` to skip while playing.
In multiplayer, skipping moves everyone in the room to the next level.

## Floor 3 stairs (no teleporting)
Part 3 has three floors ("Floor 3 — Level 1/2/3 of 3"). The stairs are real, full-height flights with concrete walls, lamps and
yellow safety stripes on every step: "down" stairs go down a whole floor through an opening in the floor, "up" stairs climb a whole
floor through an opening in the ceiling. You just keep walking: the stairwell continues straight past the last step and the next
floor is swapped in at exactly the same spot (the two floors are lined up so each pair of flights is one staircase), so there is
no button and no teleport (just a very faint, short fade to hide the level loading). A hunting Skin-Stealer follows you up or
down a few seconds later.

## Habitable Zone notes
- Part 1 (Floor 1, garage): the poster hangs on the wall above the row of four parked cars. The elevator keypad code is the
  cars' colors from left to right as you face them.
- Part 2 (Floor 2, the keys): a Skin-Stealer spawns in the middle of the garage.
- Part 3 (Floor 3): a Skin-Stealer prowls the third floor.
- Part 4 (Floor 4): the metal gate is in the EAST WALL OF THE FIRST ROOM (just north of where you spawn), next to a
  "SECURITY OVERRIDE NEEDED" panel with red lights. A long walkable corridor behind it leads to a huge dark hall with 5 smilers
  (they only move when you look away). The gate stays locked until the Security Terminal task in the Hub is done (go through the
  blue door; match the target code block 4 times). A hint appears on screen a few seconds after you arrive.
  In multiplayer, one player finishing the task unlocks the gate for everyone.
- Hiding: if a Skin-Stealer is hunting you and you stay out of its sight and quiet (crouched or still) for 5 seconds,
  or hide in a locker for 5 seconds, it gives up and walks away.

## Level 0 notes
Find the 4 ladder pieces (north-east of the lobby), repair the ladder in the north room, climb it and take the key, then unlock the
wooden door, cross the pit on the beams (Q / E to keep your balance; stepping off a beam drops you to Part 2) and crawl through the
vent to the exit. The blue door in the south leads to the Hub: going through it and coming back keeps your progress in Level 0
(pieces, ladder, key, opened doors). Dying and restarting still starts the level fresh.

## Level 0 graphics (HD pack)
Level 0 (`hq:1` in its definition) has an HD pass: 256x1024 wallpaper in two variants (clean and water-stained) with fabric/stripe bump maps, 512 px carpet
and ceiling tiles with bump maps, soft grime over the whole floor and ceiling, contact shadows along every wall, framed light panels with glow halos, floating
dust, flashlight shadows and film grain. All textures are drawn in code at start-up (about 0.4 s), so there are no image files and no downloads.
Level 1 (the Habitable Zone, all six floors: `hq:2`) gets the same pack in a concrete-garage style: painted concrete walls with a dado band, tie holes, cracks and stains, asphalt floor, formwork ceiling slabs, glow tinted by each floor's own light colour; stairwell openings are left clear.
Level 2 — Pipe Dreams gets the garage style with a rusty stain boost (`hq:2,rust:1`).
Press **G** in Level 0, Level 1 or Level 2 to cycle quality (high / medium / low). It also steps down by itself if the frame rate drops. If anything in the pack fails, Level 0
quietly keeps its old look. The code is in `index.html` (`HQT` = texture generator, `hqApply` / `hqTick` = runtime); `hqtex.js` and `hqrun.js` are readable copies.

## Level 3 — Electrical Station (rebuilt)
Entrance hall, West Substation, East Substation and a Generator Room, three breakers in each. All nine light the gate panel and power the exit. Coloured signs mark the three
section doors (yellow West, blue East, red Generator); Hounds cannot open doors or use the two crawlspaces, so close doors behind you; blue puddles are live (stamina hit, and Hounds
hear it). Based on community walkthroughs of the real level (three sections, nine breakers); the room-by-room geometry is our own. Map picture: `level3_map.png`. Uses the HD pack (`hq:2,rust:1`).

## Seamless stairs (Floor 3)
The stairs on the three Floor 3 levels no longer flash black. While you are on a flight, the floor you are walking towards is already drawn in place (shifted onto this staircase and raised or
lowered one storey: `hqStairPrev` in `index.html`, readable copy in `hqrun.js`), so when the real swap happens nothing you can see changes. It is built once per level and shown only near a flight.

## Placeholder levels
Hub doors 7, 9, 52, 94, 188 and 3999 now lead to placeholder levels (`PHL` in `index.html`, readable copy in `placeholders.js`): small, harmless mazes with the right title and mood
colours, an exit, and a blue Hub door. They sit in the campaign after "Level !" in the order 94, 7, 9, 188, 52, 3999 (3999 is the last level before the ending). To build a real
level, replace its `PH(...)` entry with the real level object and keep its `hid` number.

## Testing levels
`npm test` checks the network relay. `npm run test:levels` (needs Node 22+; runs the Level 0, Level 1 and placeholder suites) loads every level headlessly and plays Level 0 through the real
engine (`node leveltest.js 1` also crash-tests the Habitable Zone floors) (pieces, ladder, key, door, pit, vent, exit, Hub round trip, falling, random-play crash test). See CHANGELOG.md for what has been checked level by level.
