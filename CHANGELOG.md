# Changelog — level by level

Working method: one level at a time, starting with Level 0. Each level gets a headless playthrough in `leveltest.js` before it is called done.

## Level 0 — The Lobby  ✅ (done)
**Checked (all pass):** the four ladder pieces can be collected; the ladder repairs and climbs into the shaft; you can walk inside the shaft and take the key;
the wooden door needs the key; the pit can be crossed on the beams with Q / E and stepping off drops you to Part 2; the vent hatch opens, the crawl zone works,
and the exit leads to Level 1 (Floor 1); the blue door reaches the Hub and Hub door 0 returns to Level 0; two players in a room stay in sync (pieces, doors, level changes,
and the Hub round trip); 15,000 frames of random play without a crash; flow-field cost is ~0.8 ms per call on the 258×258 map.

**Fixed:** going through Level 0's blue Hub door and coming back used to reset the whole puzzle (pieces, ladder, key, opened doors). Progress is now kept for that
round trip. Dying and restarting still resets the level. In co-op the player who walks back keeps everything, and teammates get the pieces and opened doors synced.

**Code touched in `index.html`:** `enterHub`, `leaveHub`, the `lob` builder (`c.snap` / `c.rest`) and the `load` wrapper.

### Level 0 graphics pass (HD pack)
**Added:** generated HD textures (wallpaper x2 variants, carpet, ceiling tile) with bump maps and anisotropic filtering; seamless grime overlays; contact shadows at wall bases
(skipped over the pit); ceiling light panels with a frame and tubes plus glow halos on the nearest 36 lights; dust motes; flashlight shadows; film grain; adaptive quality
(auto step-down below ~38 fps, `G` key to cycle). Enabled only for Level 0. Textures are built once and cached.
**Checked:** all texture generators run (about 0.4 s total, seamless tiling checked, previews inspected), the pack builds and updates without errors, quality governor and G key work,
shadows/grain switch off in other levels, and the whole Level 0 playthrough and co-op tests still pass.
**Not checked (needs a real GPU and eyes):** actual look and frame rate on your devices, bump strength (`bumpScale` in `hqApply`), shadow acne, glow size (`size:1.9`) and brightness (`.34`).
**Free sources used:** none downloaded (this environment has no internet access); ambientCG and Poly Haven are CC0 and can be wired in later if you add files.

## Level 1 — The Habitable Zone (all six floors)  🟡 graphics done, gameplay audit still to do
**Added:** the same HD pack as Level 0, in a garage style: painted-concrete walls (dado band, formwork tie holes, bugholes, a cracked and stained variant), asphalt floor, ceiling slabs, bump maps,
grime, contact shadows, glow halos tinted by each floor's light colour, dust, flashlight shadows, grain, adaptive quality (G key). Stairwell openings on the Floor 3 levels are cut out of the grime and contact shadows.
**Checked:** all six floors build the pack and survive about 3,500 frames of random play each (including the stair levels); all earlier Level 0 and co-op tests still pass.
**Not checked:** how it looks and runs on a real GPU; the floors' puzzles (elevator code, four keys, stairs, security gate) were not replayed this round.

## Level 3 — Electrical Station: new map, layout and graphics  ✅ (needs your eyes)
**Changed:** the 21x21 random maze with 2 breakers and a wire fuse box is replaced by a hand-laid 31x31 map: entrance hall, West and East substations, Generator Room (3 breakers each), gate panel with 9 lamps,
doors Hounds cannot open, 2 crawlspaces, live puddles, Hounds that patrol their own section, ceiling pipes, the rust-concrete HD pack. The wire puzzle was removed (the real level ends on the breakers).
Breaker states sync in co-op. **Checked:** reachability of all breakers and the gate, gate locked until 9/9, doors, crawl, puddle, Hound confinement and patrol, co-op sync, random play.
**Not checked:** looks and frame rate on a real GPU; the geometry is not a copy of the real map (no reference available).

## Floor 3 stairs: no more "teleport"  ✅ (needs your eyes)
**Found:** the swap itself is geometrically clean (no position, turn or height jump; the stair rise is exactly one storey), but the walls around the swap point differ between the two floors
(about 1 cell in 6 within 2 m) and a black flash covered it. **Fixed:** removed the flash and draw the floor you are walking towards in place before the swap (`hqStairPrev`).
**Checked:** previews build for all four staircases; every swap (centre line and both sides) triggers, lands on open floor and keeps yaw and height; random play on all floors still runs clean.
**Not checked:** how it looks on a real GPU. Props (cars, doors, keys) of the next floor still appear only at the swap.

## Level 2 — Pipe Dreams: graphics pass  🟡 graphics done, layout not verified
**Added:** the garage-style pack with extra rust staining, wall tiles rescaled for its 3 m cells, glow, dust, shadows, grain. **Layout:** unchanged (a short winding pipe corridor with 2 Smilers);
the real level's room-by-room layout needs a reference (see LEVEL_NOTES.md).

## Placeholder levels for Hub doors 7, 9, 52, 94, 188, 3999  ✅ (placeholders only)
**Added:** six small placeholder levels (no monsters, no items, an exit, a blue Hub door, mood colours) so every Hub door leads somewhere. Campaign order after "Level !": 94, 7, 9, 188, 52, 3999.
**Checked:** all 23 levels load with reachable exits; for each placeholder the blue door reaches the Hub, its Hub door is open and returns you, the exit goes to the next level (3999 ends the game),
and 1,200 frames of random play each run without a crash; a two-player run follows the exit, the Hub trip and the return together.
**Not done:** the real levels. The placeholders use the old plain graphics (the HD pack is only on Level 0 and the Habitable Zone).

## Layout fact-check of Levels 0 and 1  (no geometry changed)
Compared both levels with the real game's walkthroughs (see LEVEL_NOTES.md): the flow and the coarse directions match (Level 0: ladder, key, right turn to the one wooden door, balance room, vent; Level 1: garage spawn, elevator beside the spawn,
red door to the right, four cars, four keys turned together, three-floor lot, M.E.G. door and terminal). Exact room geometry can't be checked from text, so none was changed.
Open decisions: what falling in Level 0's pit does, Bacteria timing, fixed versus random spawn, whether the elevator code order matters.

## Still to do
- Part 2 — The Dark Halls, Levels 2–5, Fun, 37 and ! : graphics and audit still to do. The Habitable Zone puzzles still need a scripted playthrough.
- Build the real levels 94, 7, 9, 188, 52 and 3999 (replace the placeholders one at a time).
