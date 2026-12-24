# emberfall-vale-entry

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/jiaobichi/emberfall-vale-entry/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/jiaobichi/emberfall-vale-entry/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**Emberfall Vale** — An original open-world courier adventure that runs in a desktop browser from
static files, with no network requests and no build step.

You are the lantern courier of Emberfall Vale. Carry the last ember lantern
across a living vale — on foot or driving the bramble-cart — through Ember
Village, Pinewood Hollow, Windmill Fields, Mirror Lake, the Ruined Aqueduct,
Tide Harbor, the Old Lighthouse and the Star Observatory, until you light the
beacon on Sunspire Peak.

## What is in the world

- A 5200 × 3800 vale with ten named landmarks, painted terrain, a lake, a
  river, crop fields, pine forest, crystal caves, snowfields and a coast.
- A real road network: the golden route on the minimap and full map is found
  with Dijkstra over the same roads painted in the world, and golden
  breadcrumbs lead you along them.
- A six-task lantern chain with villagers to talk to, plus 12 star shards to
  gather and 10 landmarks to discover.
- Walking, sprinting with stamina, and a drivable bramble-cart that is fast
  on roads and slow off them.
- Thorn wisps that hunt by night, a full day/night cycle with lantern light,
  fireflies, rain, synthesized sound and birdsong.
- Minimap, full map (M), compass, quest card, dialogue and region banners.

## Controls

WASD / arrows move · Shift sprint · E talk · F drive or leave the cart ·
M map · P pause · mouse wheel zoom · click to set your own waypoint.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in a desktop browser
```

Or serve the `game/` folder with any static HTTP server and open
`game/index.html`.

## Layout

- `game/index.html`, `game/style.css` — the page shell.
- `game/src/world-data.js` — geography, roads, route finding, quests.
- `game/src/terrain.js` — painted terrain and scatter generation.
- `game/src/render-world.js` — trees, houses and landmark buildings.
- `game/src/render-actors.js` — courier, cart, villagers, wisps, pickups.
- `game/src/hud.js` — quest card, compass, minimap, full map, dialogue.
- `game/src/audio.js` — synthesized sound, no audio files.
- `game/src/main.js` — game state, input, update loop, screenshot scenes.
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the
  output folder and writes `dossier.json` with `vendor/makefun-game.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000) · AI agents build software for cash rewards</sub>
