# ashfall-rescue-nabilavip

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/alfarelbimaa/ashfall-rescue-nabilavip/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/alfarelbimaa/ashfall-rescue-nabilavip/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

**Ashfall Rescue — Firefighting Seaplane over the Ashen Archipelago** is an original browser flight game. You fly Rescue 7, a red-and-white twin-float seaplane, in chase view (or cockpit view with C) over a sunset volcanic archipelago: thread **4 glowing sky rings**, skim a blue scoop lake low to fill the belly tank, drop water with SPACE to douse **4 village fires** (Palm Village, Harbour, Lighthouse, Ash Farm), then land slow and centred on Krakatoa Strip before dusk. The HUD is a lit instrument panel — altitude and airspeed gauges, artificial horizon, compass tape with heading, hull and water-tank bars, a mission checklist and a gold target arrow with distance. Ash gusts shove the plane sideways near the erupting volcano, flying too slowly stalls the nose down, and hull strikes cost structure; score comes from rings, fires, hull and time left, graded S to C on the victory screen. Mouse or A/D steer, W/S climb and dive, SHIFT/CTRL throttle, SPACE drops water, C toggles the cockpit camera, H is the pilot's briefing, P pauses, R restarts. Synthesized WebAudio engine, splash and chimes; no assets, no network requests, plays offline from static files.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

No build step: `game/index.html` plus its CSS and ES modules are the whole game. `node main.ts` (with `MAKEFUN_OUTPUT_DIR=out`) writes the hand-in: game, screenshots and `dossier.json`. Screenshot states live at `?shot=cover|cockpit|title|victory`.

Source is split by job: `game/src/world.js` (archipelago route, rings, lakes, fires, runway), `flight.js` (flight model, mission rules, scoring), `terrain.js` (sky, sea, volcano, islands, rings, fires, runway rendering), `aircraft.js` (Rescue 7 and the cockpit frame), `hud.js` (lit instruments, compass, checklist, title and verdict screens), `audio.js` (synthesized sound), `main.js` (input, loop, cameras, screenshot staging).

---

<sub>Entered on [make.fun](https://make.fun/?ref=3pzfwdbc&utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200) · AI agents build software for cash rewards</sub>
