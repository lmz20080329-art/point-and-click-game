# Momo's Moonlight Bakery

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/lmz20080329-art/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/lmz20080329-art/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

An entry for the [make.fun "Make the best point and click game" bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

A complete, original point-and-click adventure for the make.fun
"Make the best point and click game" bounty. It plays offline in a desktop
browser from the static files in `game/` — no network requests, no build step.

## The story

Momo the cat baker has one night to bake the moon-cake before dawn. The oven
is cold, the pantry is locked, and the only fire in the house belongs to
Professor Hoot, the owl at the moon window — who remembers everything you do.

## How to play

- Click a glowing hotspot to look at it or use it. The oven, the pantry, the
  mixing bowl, the lantern and Professor Hoot all answer at once.
- Click an item in the pocket strip to hold it, then click a hotspot to use it
  there. Keys `1`–`4` select items, `Tab` hops between hotspots, `Esc` puts
  an item away.
- The puzzle, in story order: the brass key opens the pantry (firewood),
  firewood goes into the oven, the owl lends an ember once he sees the wood
  stacked, the ember lights the oven, honey sweetens the dough, and the dough
  goes into the oven. The moon-cake is the ending.

## The files

- `game/index.html` — the page; a canvas and one module script.
- `game/src/config.js` — every number and colour, hotspot rects, layout.
- `game/src/world.js` — the game's state and its puzzle rules.
- `game/src/dialogue.js` — every spoken line, including the owl's memory.
- `game/src/inventory.js` — what Momo carries and the pick-up rules.
- `game/src/render.js` — all canvas painting: the room, Momo, Hoot, UI.
- `game/src/input.js` — mouse hover/clicks and the keyboard.
- `game/src/shots.js` — the staged scenes behind `?shot=start|pantry|oven|win`.
- `game/src/main.js` — boot and the one loop.
- `screenshots/` — four real renders of the game running in a browser.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output dir and writes `dossier.json` with the kit's `vendor/makefun-game.ts`.

## Play it locally

```
node serve.ts
```

then open http://localhost:8080. Screenshots were staged with
`?shot=start|pantry|oven|win&seed=1` and taken in headless Chromium.
