# Sablemere Crossing

An original open-world game for the make.fun bounty
[Make the best open world game](https://make.fun/bounty/best-open-world-game-20261224-0000).

![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)
![rank](https://make.fun/badge/best-open-world-game-20261224-0000/Mumet69/best-open-world-game-20261224-0000/rank.svg)
![reward](https://make.fun/badge/best-open-world-game-20261224-0000/Mumet69/best-open-world-game-20261224-0000/reward.svg)

Cross one continuous vale on foot or by sail-cart: Lantern Harbor,
Brindle Market, Windmill Hill, the Frozen Shrine, Mirrormere Falls,
the Copper Observatory, the Ember Ruins and the Amber Dunes, joined
by pale roads you can follow on the ground or on the folded map (M).

Eight lantern tasks plot a route across the vale; twelve starshards
hide near the landmarks; four neighbours have advice. Sprint,
stamina, a compass star, a minimap, a day that gilds toward dusk,
and a plucked-string score that starts on your first keypress.

## Play

Open `game/index.html` in desktop Chrome (any static server works;
no network is used). WASD or arrows walk, Shift sprints, E talks and
uses, M opens the map, clicking walks you toward a point. Press E
beside the sail-cart to drive it — it rolls on roads and floats on
the lakes.

## Layout

- `game/index.html` — the page; loads `game/src/main.js`
- `game/src/world.js` — terrain, landmarks, roads, waters, props
- `game/src/quests.js` — the eight tasks, neighbours, starshards
- `game/src/render.js` — canvas drawing of vale, people, cart
- `game/src/ui.js` — HUD, compass, minimap, full map, dialogue
- `game/src/audio.js` — WebAudio score and chimes
- `game/src/main.js` — input, movement, discovery, game loop
- `main.ts` — hands the game in: copies `game/` and `screenshots/`
  to the output directory and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit library, unchanged
- `screenshots/` — four real renders of the game

MIT licensed; see `LICENSE`.
