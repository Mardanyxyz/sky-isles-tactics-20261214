// SKYWARD TACTICS — pure tactics engine: battle state, movement ranges,
// combat forecasts, abilities, status effects and the utility enemy AI.
// No DOM here, so tests/simulate.mjs can run AI-vs-AI battles headless.

import { BOARD_W, BOARD_H, TERRAIN, HERO_CLASSES, ENEMY_TYPES, HERO_ROSTER, MISSIONS, terrainAt } from './data.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export const key = (x, y) => x + ',' + y;
export const manhattan = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

let nextId = 1;
function spawnUnit(side, cls, name, x, y) {
  const base = side === 'hero' ? HERO_CLASSES[cls] : ENEMY_TYPES[cls];
  return {
    id: nextId++, side, cls, name: name || base.title, title: base.title,
    x, y, hp: base.hp, maxHp: base.hp, atk: base.atk, def: base.def,
    mov: base.mov, rng: base.rng, spd: base.spd, crit: base.crit,
    color: base.color, accent: base.accent, weapon: base.weapon,
    ability: base.ability || null, abilityName: base.abilityName || null,
    boss: !!base.boss, alive: true, acted: false, moved: false,
    buffAtk: 0, shield: 0, stun: 0, turret: false,
  };
}

export function createBattle(missionIndex, seed) {
  const mission = MISSIONS[missionIndex];
  const units = [];
  HERO_ROSTER.forEach((h, i) => {
    const [x, y] = mission.heroes[i];
    units.push(spawnUnit('hero', h.cls, h.name, x, y));
  });
  for (const e of mission.enemies) units.push(spawnUnit('enemy', e.type, e.name, e.at[0], e.at[1]));
  const battle = {
    missionIndex, mission, units, round: 1, order: [], turnIdx: 0,
    log: [], over: null, rng: makeRng(seed), kills: 0, heroesLost: 0,
  };
  startRound(battle);
  log(battle, mission.name + ' — ' + mission.objective);
  return battle;
}

export function log(battle, text) {
  battle.log.push(text);
  if (battle.log.length > 40) battle.log.shift();
}

export function startRound(battle) {
  for (const u of battle.units) { u.acted = false; u.moved = false; u.buffAtk = 0; }
  battle.order = battle.units.filter(u => u.alive)
    .sort((a, b) => b.spd - a.spd || a.id - b.id).map(u => u.id);
  battle.turnIdx = 0;
  // Brass turrets zap the nearest foe at the top of each round.
  for (const u of battle.units) {
    if (!u.alive || !u.turret) continue;
    const foes = battle.units.filter(v => v.alive && v.side !== u.side && manhattan(u, v) <= 2)
      .sort((a, b) => a.hp - b.hp);
    if (foes[0]) dealDamage(battle, u, foes[0], 6, 'turret');
  }
  checkEnd(battle);
}

export const unitById = (battle, id) => battle.units.find(u => u.id === id);
export const unitAt = (battle, x, y) => battle.units.find(u => u.alive && u.x === x && u.y === y);
export const activeUnit = battle => unitById(battle, battle.order[battle.turnIdx]);

export function terrainOf(battle, x, y) { return TERRAIN[terrainAt(battle.mission, x, y)]; }
export function heightOf(battle, x, y) { return terrainOf(battle, x, y).height; }

// Dijkstra over terrain costs; occupied tiles block, allies may be passed.
export function moveRange(battle, unit) {
  const dist = new Map([[key(unit.x, unit.y), 0]]);
  const prev = new Map();
  const queue = [[0, unit.x, unit.y]];
  while (queue.length) {
    queue.sort((a, b) => a[0] - b[0]);
    const [d, x, y] = queue.shift();
    if (d > dist.get(key(x, y))) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= BOARD_W || ny >= BOARD_H) continue;
      const cost = terrainOf(battle, nx, ny).cost;
      if (!isFinite(cost)) continue;
      const occ = unitAt(battle, nx, ny);
      if (occ && occ.side !== unit.side) continue;
      const nd = d + cost;
      if (nd > unit.mov) continue;
      if (nd < (dist.get(key(nx, ny)) ?? Infinity)) {
        dist.set(key(nx, ny), nd);
        prev.set(key(nx, ny), key(x, y));
        queue.push([nd, nx, ny]);
      }
    }
  }
  for (const k of [...dist.keys()]) {
    const [x, y] = k.split(',').map(Number);
    const occ = unitAt(battle, x, y);
    if (occ && occ.id !== unit.id) dist.delete(k);
  }
  return { dist, prev };
}

export function pathTo(range, x, y) {
  const path = [];
  let k = key(x, y);
  while (k) { const [px, py] = k.split(',').map(Number); path.unshift({ x: px, y: py }); k = range.prev.get(k); }
  return path;
}

// Elevation: attacking from higher ground grants +1 ATK per level and
// +1 range from a peak. Forest/ruin soak damage.
export function effectiveRange(battle, unit, from) {
  const h = heightOf(battle, (from || unit).x, (from || unit).y);
  return unit.rng + (h >= 2 ? 1 : 0);
}

export function forecast(battle, attacker, defender, from) {
  const aPos = from || attacker;
  const heightBonus = Math.max(0, heightOf(battle, aPos.x, aPos.y) - heightOf(battle, defender.x, defender.y));
  const terrainDef = terrainOf(battle, defender.x, defender.y).def;
  const dmg = Math.max(1, attacker.atk + attacker.buffAtk + heightBonus - defender.def - terrainDef);
  const critDmg = Math.round(dmg * 1.6);
  const dist = manhattan(aPos, defender);
  const canCounter = defender.alive && dist <= effectiveRange(battle, defender) && dist >= 1;
  const counter = canCounter
    ? Math.max(1, defender.atk + defender.buffAtk - attacker.def - terrainOf(battle, aPos.x, aPos.y).def)
    : 0;
  return {
    dmg, critDmg, crit: attacker.crit, counter,
    lethal: dmg >= defender.hp, heightBonus, terrainDef,
  };
}

export function dealDamage(battle, source, target, amount, kind) {
  const soaked = Math.min(target.shield, amount);
  target.shield -= soaked;
  const dealt = amount - soaked;
  target.hp -= dealt;
  log(battle, `${source.name} hits ${target.name} for ${dealt}${kind === 'crit' ? ' CRIT!' : ''}`);
  if (target.hp <= 0 && target.alive) {
    target.hp = 0; target.alive = false;
    if (target.side === 'enemy') battle.kills++; else battle.heroesLost++;
    log(battle, `${target.name} is down!`);
  }
  checkEnd(battle);
  return dealt;
}

// One attack with crit roll + counterattack. Returns event list for FX.
export function attack(battle, attacker, defender) {
  const events = [];
  const f = forecast(battle, attacker, defender);
  const crit = battle.rng() * 100 < f.crit;
  const dealt = dealDamage(battle, attacker, defender, crit ? f.critDmg : f.dmg, crit ? 'crit' : 'hit');
  events.push({ type: crit ? 'crit' : 'hit', from: attacker, to: defender, amount: dealt });
  if (defender.alive && f.counter > 0 && !battle.over) {
    const back = dealDamage(battle, defender, attacker, f.counter, 'counter');
    events.push({ type: 'counter', from: defender, to: attacker, amount: back });
  }
  return events;
}

function knockback(battle, unit, dx, dy, steps) {
  for (let i = 0; i < steps; i++) {
    const nx = unit.x + dx, ny = unit.y + dy;
    if (nx < 0 || ny < 0 || nx >= BOARD_W || ny >= BOARD_H) break;
    if (!isFinite(terrainOf(battle, nx, ny).cost) || unitAt(battle, nx, ny)) {
      dealDamage(battle, unit, unit, 3, 'crash'); // slammed into the scenery
      break;
    }
    unit.x = nx; unit.y = ny;
  }
}

// Hero abilities. target is a tile {x,y} (or null for self/area-centred ones).
export function useAbility(battle, unit, target) {
  const events = [];
  const foes = battle.units.filter(u => u.alive && u.side !== unit.side);
  const allies = battle.units.filter(u => u.alive && u.side === unit.side);
  switch (unit.ability) {
    case 'rally':
      for (const a of allies) if (manhattan(unit, a) <= 2) { a.buffAtk += 3; a.shield += 4; }
      log(battle, `${unit.name} raises the Rally Banner! +3 ATK, +4 shield nearby.`);
      events.push({ type: 'rally', from: unit, to: unit, amount: 3 });
      break;
    case 'volley': {
      log(battle, `${unit.name} looses an Arrow Volley!`);
      for (const f of foes) {
        if (Math.abs(f.x - target.x) <= 1 && Math.abs(f.y - target.y) <= 1) {
          const d = dealDamage(battle, unit, f, Math.max(1, unit.atk - f.def), 'volley');
          events.push({ type: 'volley', from: unit, to: f, amount: d });
        }
      }
      break;
    }
    case 'gust': {
      log(battle, `${unit.name} calls a Tempest Gust!`);
      for (const f of foes) {
        if (manhattan(unit, f) <= 3) {
          const d = dealDamage(battle, unit, f, Math.max(1, unit.atk - 2 - f.def), 'gust');
          events.push({ type: 'gust', from: unit, to: f, amount: d });
          if (f.alive) knockback(battle, f, Math.sign(f.x - unit.x) || 1, Math.sign(f.y - unit.y), 2);
        }
      }
      break;
    }
    case 'heal': {
      const ally = unitAt(battle, target.x, target.y);
      if (ally && ally.side === unit.side) {
        const healed = Math.min(14, ally.maxHp - ally.hp);
        ally.hp += healed; ally.stun = 0;
        log(battle, `${unit.name} mends ${ally.name} for ${healed} HP.`);
        events.push({ type: 'heal', from: unit, to: ally, amount: healed });
      }
      break;
    }
    case 'turret': {
      const t = spawnUnit(unit.side, 'engineer', 'Brass Turret', unit.x, unit.y);
      t.hp = t.maxHp = 18; t.atk = 6; t.def = 4; t.mov = 0; t.rng = 2; t.spd = 1;
      t.turret = true; t.color = '#c98a2d'; t.accent = '#5a3a1a'; t.weapon = 'turret';
      // Engineer steps aside if a free neighbour exists.
      const spot = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [unit.x + dx, unit.y + dy])
        .find(([x, y]) => x >= 0 && y >= 0 && x < BOARD_W && y < BOARD_H
          && isFinite(terrainOf(battle, x, y).cost) && !unitAt(battle, x, y));
      if (spot) { unit.x = spot[0]; unit.y = spot[1]; }
      battle.units.push(t);
      log(battle, `${unit.name} deploys a Brass Turret!`);
      events.push({ type: 'turret', from: unit, to: t, amount: 0 });
      break;
    }
    case 'dash':
      unit.mov += 4; // Gale Dash: a second, longer move this turn
      log(battle, `${unit.name} rides the Gale Dash!`);
      events.push({ type: 'dash', from: unit, to: unit, amount: 4 });
      break;
  }
  return events;
}

export function endTurn(battle) {
  const u = activeUnit(battle);
  if (u) { u.acted = true; if (u.ability === 'dash') u.mov = HERO_CLASSES.lancer.mov; }
  battle.turnIdx++;
  while (battle.turnIdx < battle.order.length) {
    const next = activeUnit(battle);
    if (next && next.alive && !next.turret) {
      if (next.stun > 0) { next.stun--; log(battle, `${next.name} is stunned and skips a turn.`); battle.turnIdx++; continue; }
      break;
    }
    battle.turnIdx++;
  }
  if (battle.turnIdx >= battle.order.length && !battle.over) {
    battle.round++;
    startRound(battle);
  }
  checkEnd(battle);
}

export function checkEnd(battle) {
  if (battle.over) return battle.over;
  const heroes = battle.units.some(u => u.alive && u.side === 'hero' && !u.turret);
  const foes = battle.units.some(u => u.alive && u.side === 'enemy');
  if (!foes) battle.over = 'victory';
  else if (!heroes) battle.over = 'defeat';
  return battle.over;
}

// ---- Utility AI: score every (destination, target) pair, take the best.
// Rewards kills, damage, high ground and cover; punishes standing in the
// open next to many foes. Healers and the wounded draw extra fire.
export function planAiTurn(battle, unit) {
  const { dist } = moveRange(battle, unit);
  const foes = battle.units.filter(u => u.alive && u.side !== unit.side);
  let best = null;
  for (const k of dist.keys()) {
    const [x, y] = k.split(',').map(Number);
    const tile = terrainOf(battle, x, y);
    let groundScore = tile.def * 2 + tile.height * 3;
    const nearestFoe = Math.min(...foes.map(f => manhattan({ x, y }, f)));
    groundScore -= nearestFoe * 3.2; // close the distance — battles must end
    const danger = foes.filter(f => manhattan({ x, y }, f) <= f.mov + f.rng).length;
    groundScore -= danger * 0.8;
    let bestTarget = null, bestAttack = -Infinity;
    for (const foe of foes) {
      const d = manhattan({ x, y }, foe);
      if (d < 1 || d > effectiveRange(battle, unit, { x, y })) continue;
      const f = forecast(battle, unit, foe, { x, y });
      let score = f.dmg * 3 + (f.lethal ? 60 : 0) - f.counter * 2;
      if (foe.cls === 'medic') score += 14;
      if (foe.hp <= foe.maxHp * 0.4) score += 10;
      if (foe.boss) score -= 6; // don't suicide into the admiral
      if (score > bestAttack) { bestAttack = score; bestTarget = foe; }
    }
    const total = groundScore + (bestTarget ? bestAttack : 0);
    if (!best || total > best.score) best = { x, y, target: bestTarget, score: total };
  }
  return best || { x: unit.x, y: unit.y, target: null, score: 0 };
}

export function runAiTurn(battle, unit) {
  const plan = planAiTurn(battle, unit);
  unit.x = plan.x; unit.y = plan.y; unit.moved = true;
  let events = [];
  if (plan.target && plan.target.alive) events = attack(battle, unit, plan.target);
  return { plan, events };
}
