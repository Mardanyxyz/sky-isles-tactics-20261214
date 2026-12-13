# SKYWARD TACTICS — Isles of the Brass Wind

![License: MIT](https://img.shields.io/badge/license-MIT-green)
![Static](https://img.shields.io/badge/static-no_build_step-blue)
![Canvas](https://img.shields.io/badge/canvas-1280x480-orange)
[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Mardanyxyz/sky-isles-tactics-20261214/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Mardanyxyz/sky-isles-tactics-20261214/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

A bright isometric turn-based tactics game on floating sky isles, built for
the make.fun bounty [Make the best turn-based tactics game](https://make.fun/competitions/best-turn-based-tactics-game-20261213-1600).

![Cover](screenshots/1-cover.jpg)

## Play

Serve the folder and open the game (no build step, no network):

```sh
node serve.ts        # then open http://localhost:8080
```

Or open `game/index.html` through any static HTTP server.

## How it plays

- **3-mission campaign** over a 10×7 isometric isle: Dawn Anchor, Bridge of
  Gales, and the boss finale against **Admiral Vex**.
- **6 hero classes** — Sky Captain, Wind Lancer, Cloud Archer, Storm Mage,
  Brass Engineer, Dawn Medic — each with a signature ability on **Q**:
  Rally Banner, Gale Dash, Arrow Volley, Tempest Gust (knockback), Deploy
  Turret, Dawn Mend.
- **5 enemy types + boss**: raiders, crossbowmen, iron brutes, hexers and
  gear hounds, driven by a utility AI that hunts healers and the wounded,
  takes cover and high ground, and finishes kills.
- **Elevation matters**: attacking downhill grants +ATK per height level,
  and a peak grants +1 range. Forest and ruins soak damage; sky pools and
  open sky are impassable; bridges are chokepoints gusts can clear.
- Initiative **turn order** ribbon, blue move range with path preview, red
  attack range, and a **combat forecast** panel (damage, crit, counter,
  LETHAL) before you commit.
- Mouse + keyboard: click, arrows/WASD + Enter, Q ability, Space wait,
  R restart, M mute. Synthesized WebAudio SFX, floating damage numbers,
  battle log, victory/defeat endings.

## Structure

```
game/index.html        page shell (1280×480 canvas)
game/src/data.js       classes, enemies, terrain, 3 mission maps
game/src/engine.js     pure tactics engine + utility AI (headless-testable)
game/src/sprites.js    procedural unit art, one silhouette per class
game/src/render.js     isometric board, sky, terrain detail, highlights
game/src/hud.js        turn ribbon, unit card, forecast, log, endings
game/src/audio.js      synthesized WebAudio SFX
game/src/main.js       input, turn flow, animation, ?shot= scenes
tests/simulate.mjs     AI-vs-AI battles must end (node tests/simulate.mjs)
main.ts                hand-in: copies game/ + screenshots/, writes dossier
screenshots/           4 real Chrome renders of the game
```

## License

MIT — see [LICENSE](LICENSE).
