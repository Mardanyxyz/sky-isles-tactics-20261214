// Headless AI-vs-AI simulation: every mission must reach an ending
// (victory or defeat) under the utility AI for both sides, across seeds.
import { createBattle, activeUnit, runAiTurn, endTurn, checkEnd } from '../game/src/engine.js';

let failures = 0;
for (let mission = 0; mission < 3; mission++) {
  for (const seed of [1, 7, 42, 1234]) {
    const battle = createBattle(mission, seed);
    let guard = 0;
    while (!battle.over && guard++ < 4000) {
      const u = activeUnit(battle);
      if (!u) { endTurn(battle); continue; }
      runAiTurn(battle, u);
      if (!checkEnd(battle)) endTurn(battle);
    }
    const ok = !!battle.over && battle.round <= 60;
    console.log(`mission ${mission + 1} seed ${seed}: ${battle.over || 'NO END'} in round ${battle.round}, kills ${battle.kills}, heroes lost ${battle.heroesLost}`);
    if (!ok) failures++;
  }
}
if (failures) { console.error(failures + ' simulation(s) failed'); process.exit(1); }
console.log('All 12 AI-vs-AI battles ended cleanly.');
