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
WASD move · Shift sprint · C (hold) crouch · Space jump · E interact · F flashlight · V mute mic.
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
