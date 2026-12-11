# Last Light at Brinehook

[![make.fun · best-pinball-game-20261208-1600](https://make.fun/badge/best-pinball-game-20261208-1600.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600?utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600)
[![rank](https://make.fun/badge/best-pinball-game-20261208-1600/chencarl025-max/pinball-game/rank.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600)
[![reward](https://make.fun/badge/best-pinball-game-20261208-1600/chencarl025-max/pinball-game/reward.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600?utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600)

You have three balls to bring ships home through Brinehook Sound. Ring the Cinder, Wick and Foam buoys to light the lighthouse, then shoot a return ramp before the fog closes in.

![The three buoys lit during play, with the ball at the Foam buoy and both rescue ramps illuminated.](screenshots/01-last-light.jpg)

## Play

Open `game/index.html` in desktop Chrome. The table, engraved coastline and synthesized bells all run from the local files. The keeper's handbook beside the playfield has the shot values.

| Action | Keyboard | Mouse |
| --- | --- | --- |
| Launch | Hold and release Space, or tap for a steady shot | Hold and release **Launch ball** or the spring lane |
| Flip | Hold the left/right arrows or A/D | Hold the corresponding half of the table |
| Nudge | N | **Nudge** |
| Pause / resume | P or Esc | **Pause** or **Resume** |
| Sound | M | **Sound on/off** |

Each newly lit buoy scores 500. A ramp scores 1,500. Alternate between the west and east ramps within 14 seconds to raise the multiplier, up to ×5. Lighting all three buoys opens a 30-second rescue worth 9,000 times the current multiplier. Each ball has one seven-second save. Three quick nudges lock the flippers briefly. The highest completed watch is saved in this browser when storage is available.

## Run it

Use Node.js 22.18 or newer to write the competition output. On macOS or Linux, from the repository root, run

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

The command copies the playable files and screenshots into `out/` and writes `out/dossier.json` with the kit's original `vendor/makefun-game.ts`. The game uses a fixed 240 Hz physics step, moving flipper surfaces, polyline rail contacts and two directed wire ramps. Its artwork is drawn in Canvas 2D and its sound is generated with Web Audio.

---

<sub>Referral link for this entry on [make.fun](https://make.fun/?ref=w5nf7tny&utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600).</sub>
