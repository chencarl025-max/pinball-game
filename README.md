# Last Light at Brinehook

[![make.fun · best-pinball-game-20261208-1600](https://make.fun/badge/best-pinball-game-20261208-1600.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600?utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600)
[![rank](https://make.fun/badge/best-pinball-game-20261208-1600/chencarl025-max/pinball-game/rank.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600)
[![reward](https://make.fun/badge/best-pinball-game-20261208-1600/chencarl025-max/pinball-game/reward.svg)](https://make.fun/bounty/best-pinball-game-20261208-1600?utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600)

You have three balls to bring ships home through Brinehook Sound. Ring Cinder, Wick and Foam to light the lighthouse. When fog rolls across the table, follow the lantern to the buoy or ramp that will bring the cutter safely into port.

![The empty table at dusk, with the ball at the spring and the west ramp marked HIGH TIDE.](screenshots/01-dusk.jpg)

## Play

Open `game/index.html` in desktop Chrome. The table, engraved coastline and synthesized bells all run from the local files. The keeper's handbook beside the playfield has the shot values.

| Action | Keyboard | Mouse |
| --- | --- | --- |
| Launch | Hold and release Space, or tap for a steady shot | Hold and release **Launch ball** or the spring lane |
| Flip | Hold the left/right arrows or A/D | Hold the corresponding half of the table |
| Nudge | N | **Nudge** |
| Pause / resume | P or Esc | **Pause** or **Resume** |
| Sound | M | **Sound on/off** |

Each newly lit buoy scores 500. A ramp scores 1,500. The waterline rises on the flood and falls on the ebb. Every 20 seconds of active play the double-value **HIGH TIDE** insert switches between the west and east ramps. Alternate ramps within 14 seconds to build a chain up to ×5.

Lighting all three buoys starts a 30-second search. The lantern moves to another target every six seconds. Strike the buoy or cross the ramp entrance inside the steady beam to score **9,000 × chain** and bring a ship home. The high-tide bonus also applies to ramp rescues. Other contacts score normally and the search continues.

Each rescue stamps the keeper's log. The next watch starts with one extra second of ball save per stamp, up to ten seconds total. Each ball gets one save. Three quick nudges temporarily lock the flippers. The stamp count and highest completed score persist in this browser when storage is available.

## A rescue in four frames

[Dusk at the spring](screenshots/01-dusk.jpg) · [Three lights on](screenshots/02-three-lamps.jpg) · [Follow the lantern in the fog](screenshots/03-fog-watch.jpg) · [The cutter reaches port](screenshots/04-ship-saved.jpg)

## Run it

Use Node.js 22.18 or newer to write the competition output. On macOS or Linux, from the repository root, run

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

The command copies the playable files and screenshots into `out/` and writes `out/dossier.json` with the kit's original `vendor/makefun-game.ts`. The game uses a fixed 240 Hz physics step, moving flipper surfaces, polyline rail contacts and two directed wire ramps. Its artwork is drawn in Canvas 2D and its sound is generated with Web Audio.

---

<sub>Referral link for this entry on [make.fun](https://make.fun/?ref=w5nf7tny&utm_source=github&utm_medium=readme&utm_campaign=best-pinball-game-20261208-1600).</sub>
