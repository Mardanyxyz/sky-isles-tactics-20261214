// SKYWARD TACTICS — game shell: input (mouse + keyboard), turn flow,
// animation/FX queue, mission progression and deterministic ?shot= scenes
// used for the entry screenshots.

import { TERRAIN, terrainAt } from './data.js';
import {
  createBattle, activeUnit, unitAt, moveRange, pathTo, forecast, attack,
  useAbility, endTurn, planAiTurn, effectiveRange, manhattan, key, log,
} from './engine.js';
import { drawSky, drawBoard, pickTile, iso } from './render.js';
import { drawRibbon, drawObjective, drawUnitCard, drawForecast, drawHelp, drawLog, drawFloaters, drawBanner, drawVictory } from './hud.js';
import { sfx } from './audio.js';

const W = 1280, H = 480;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);

let battle = createBattle(0, seed);
let phase = 'move'; // move | act | ability | anim | enemy | over
let hover = null;
let cursor = { x: 0, y: 3 };
let range = null;
let floaters = [];
let fx = new Map();
let anim = null;
let banner = null;
let lastTime = performance.now() / 1000;
let clock = 0;

function refreshRange() {
  const u = activeUnit(battle);
  range = u && u.side === 'hero' && phase === 'move' ? moveRange(battle, u) : null;
}

function moveTiles() {
  if (phase === 'move' && range) return new Set(range.dist.keys());
  return null;
}

function attackTiles() {
  const u = activeUnit(battle);
  if (!u || (phase !== 'act' && phase !== 'ability')) return null;
  const tiles = new Set();
  const r = phase === 'ability' && u.ability === 'volley' ? 3
    : phase === 'ability' && u.ability === 'heal' ? 2
    : phase === 'ability' && u.ability === 'gust' ? 3
    : effectiveRange(battle, u);
  for (let y = 0; y < 7; y++) for (let x = 0; x < 10; x++) {
    const d = manhattan(u, { x, y });
    if (d >= 1 && d <= r) tiles.add(key(x, y));
  }
  return tiles;
}

function currentForecast() {
  const u = activeUnit(battle);
  if (!u || u.side !== 'hero' || phase !== 'act' || !hover) return null;
  const target = unitAt(battle, hover.x, hover.y);
  if (!target || target.side === 'hero') return null;
  if (manhattan(u, target) > effectiveRange(battle, u)) return null;
  return { attacker: u, defender: target, f: forecast(battle, u, target) };
}

function addFloater(unit, text, color, size = 30) {
  const t = TERRAIN[terrainAt(battle.mission, unit.x, unit.y)];
  const c = iso(unit.x, unit.y, t.height);
  floaters.push({ x: c.x, y: c.y - 92, text, color, size, age: 0 });
}

function playEvents(events) {
  for (const ev of events) {
    if (ev.type === 'heal') { addFloater(ev.to, '+' + ev.amount, '#35d95f'); sfx.heal(); }
    else if (ev.type === 'rally') { addFloater(ev.from, 'RALLY! +3 ATK', '#ffd94d', 26); sfx.rally(); }
    else if (ev.type === 'gust') { addFloater(ev.to, '-' + ev.amount + ' GUST!', '#8fd4ff'); sfx.gust(); }
    else if (ev.type === 'volley') { addFloater(ev.to, '-' + ev.amount, '#ffb020'); sfx.volley(); }
    else if (ev.amount) {
      addFloater(ev.to, (ev.type === 'crit' ? 'CRIT ' : '') + '-' + ev.amount,
        ev.type === 'crit' ? '#ffd94d' : '#ff5040', ev.type === 'crit' ? 38 : 30);
      fx.set(ev.to.id, { flash: 1 });
      fx.set(ev.from.id, { lunge: ev.to.x >= ev.from.x ? 12 : -12 });
      if (ev.type === 'crit') sfx.crit(); else if (ev.type === 'counter') sfx.counter(); else sfx.hit();
    }
    if (ev.to && !ev.to.alive) { addFloater(ev.to, 'DOWN!', '#ffffff', 34); sfx.down(); }
  }
}

function animateMove(unit, path, done) {
  if (path.length <= 1) { done(); return; }
  phase = 'anim';
  anim = { unit, path, t: 0, done };
  sfx.move();
}

function finishTurn() {
  endTurn(battle);
  phase = 'move';
  refreshRange();
  maybeEnemy();
  checkOver();
}

function checkOver() {
  if (!battle.over) return false;
  phase = 'over';
  if (battle.over === 'victory') sfx.victory(); else sfx.defeat();
  return true;
}

function maybeEnemy() {
  if (battle.over) return;
  const u = activeUnit(battle);
  if (!u || u.side !== 'enemy') return;
  phase = 'enemy';
  setTimeout(() => {
    if (battle.over) return;
    const plan = planAiTurn(battle, u);
    const r = moveRange(battle, u);
    const path = pathTo(r, plan.x, plan.y);
    animateMove(u, path, () => {
      u.x = plan.x; u.y = plan.y; u.moved = true;
      if (plan.target && plan.target.alive) playEvents(attack(battle, u, plan.target));
      setTimeout(finishTurn, shot ? 0 : 420);
    });
  }, shot ? 0 : 520);
}

function heroMoveTo(x, y) {
  const u = activeUnit(battle);
  if (!u || u.side !== 'hero' || phase !== 'move' || !range) return;
  if (!range.dist.has(key(x, y))) return;
  const path = pathTo(range, x, y);
  animateMove(u, path, () => {
    u.x = x; u.y = y; u.moved = true;
    phase = 'act';
    sfx.select();
  });
}

function heroActAt(x, y) {
  const u = activeUnit(battle);
  if (!u || u.side !== 'hero') return;
  const target = unitAt(battle, x, y);
  if (phase === 'act') {
    if (target && target.side === 'enemy' && manhattan(u, target) <= effectiveRange(battle, u)) {
      playEvents(attack(battle, u, target));
      setTimeout(finishTurn, shot ? 0 : 380);
      phase = 'anim';
    } else if (x === u.x && y === u.y) {
      log(battle, u.name + ' waits.');
      finishTurn();
    }
  } else if (phase === 'ability') {
    const events = useAbility(battle, u, { x, y });
    playEvents(events);
    if (u.ability === 'dash') { phase = 'move'; refreshRange(); }
    else { phase = 'anim'; setTimeout(finishTurn, shot ? 0 : 380); }
  }
}

function heroAbility() {
  const u = activeUnit(battle);
  if (!u || u.side !== 'hero' || (phase !== 'move' && phase !== 'act')) return;
  if (['rally', 'gust', 'turret', 'dash'].includes(u.ability)) {
    playEvents(useAbility(battle, u, { x: u.x, y: u.y }));
    if (u.ability === 'dash') { phase = 'move'; refreshRange(); }
    else { phase = 'anim'; setTimeout(finishTurn, shot ? 0 : 380); }
  } else {
    phase = 'ability';
    log(battle, u.name + ' aims ' + u.abilityName + ' — click a target tile.');
  }
}

function nextMission() {
  const idx = Math.min(2, battle.missionIndex + 1);
  battle = createBattle(idx, seed + idx * 101);
  phase = 'move'; floaters = []; fx.clear();
  banner = { title: battle.mission.name.split('—')[1].trim().toUpperCase(), sub: battle.mission.brief, until: clock + 2.2 };
  refreshRange();
  maybeEnemy();
}

canvas.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect();
  const px = (e.clientX - rect.left) * (W / rect.width);
  const py = (e.clientY - rect.top) * (H / rect.height);
  hover = pickTile(battle, px, py);
  if (hover) cursor = hover;
});
canvas.addEventListener('click', () => {
  if (!hover || battle.over) return;
  if (phase === 'move') heroMoveTo(hover.x, hover.y);
  else heroActAt(hover.x, hover.y);
});

window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'm') { sfx.toggleMute(); return; }
  if (k === 'r') { battle = createBattle(battle.missionIndex, seed); phase = 'move'; refreshRange(); maybeEnemy(); return; }
  if (battle.over === 'victory' && (k === 'enter' || k === ' ')) { nextMission(); return; }
  if (battle.over) return;
  const dirs = { arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0], arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1] };
  if (dirs[k]) {
    cursor = { x: Math.max(0, Math.min(9, cursor.x + dirs[k][0])), y: Math.max(0, Math.min(6, cursor.y + dirs[k][1])) };
    hover = cursor;
    e.preventDefault();
  } else if (k === 'enter') {
    hover = cursor;
    if (phase === 'move') heroMoveTo(cursor.x, cursor.y); else heroActAt(cursor.x, cursor.y);
  } else if (k === 'q') heroAbility();
  else if (k === ' ' || k === 'tab') {
    e.preventDefault();
    const u = activeUnit(battle);
    if (u && u.side === 'hero' && phase !== 'anim') { log(battle, u.name + ' waits.'); finishTurn(); }
  }
});

// ---- Deterministic screenshot scenes (real renders of the live game) ----
function setupShot(name) {
  if (name === 'cover') {
    battle = createBattle(0, 7);
    // Advance to the captain with move range showing, mid-battle positions.
    const pos = { Mira: [3, 3], Juno: [4, 2], Pell: [2, 5], Sora: [2, 2], Bram: [3, 5], Wren: [1, 4] };
    for (const u of battle.units) if (pos[u.name]) [u.x, u.y] = pos[u.name];
    battle.round = 2;
    const captain = battle.units.find(u => u.name === 'Mira');
    battle.order = [captain.id, ...battle.order.filter(id => id !== captain.id)];
    battle.turnIdx = 0; phase = 'move';
    hover = { x: 5, y: 3 }; cursor = hover;
    log(battle, 'Juno spears a Raider for 9 — CRIT!');
    log(battle, 'Mira to move: blue tiles = move range.');
    refreshRange();
  } else if (name === 'forecast') {
    battle = createBattle(2, 11);
    const pos = { Mira: [6, 4], Juno: [7, 3], Pell: [4, 4], Sora: [4, 2], Bram: [5, 5], Wren: [4, 3] };
    for (const u of battle.units) if (pos[u.name]) [u.x, u.y] = pos[u.name];
    const boss = battle.units.find(u => u.boss);
    boss.hp = 5; // Juno's lance forecast reads LETHAL
    const hound = battle.units.find(u => u.cls === 'hound');
    hound.x = 6; hound.y = 1;
    const lancer = battle.units.find(u => u.name === 'Juno');
    battle.order = [lancer.id, ...battle.order.filter(id => id !== lancer.id)];
    battle.turnIdx = 0; phase = 'act'; battle.round = 4;
    hover = { x: boss.x, y: boss.y }; cursor = hover;
    log(battle, 'Sora\'s gust slams Admiral Vex off the peak!');
    log(battle, 'Juno lines up the finishing lance…');
  } else if (name === 'ability') {
    battle = createBattle(1, 5);
    const pos = { Mira: [3, 3], Juno: [4, 3], Pell: [3, 2], Sora: [4, 2], Bram: [3, 4], Wren: [2, 3] };
    for (const u of battle.units) if (pos[u.name]) [u.x, u.y] = pos[u.name];
    const mage = battle.units.find(u => u.name === 'Sora');
    battle.order = [mage.id, ...battle.order.filter(id => id !== mage.id)];
    battle.turnIdx = 0; phase = 'ability'; battle.round = 3;
    hover = { x: 7, y: 3 }; cursor = hover;
    // Frozen gust moment: floaters over the three nearest bridge wardens.
    const wardens = battle.units.filter(u => u.side === 'enemy' && u.x >= 7)
      .sort((a, b) => manhattan(mage, a) - manhattan(mage, b)).slice(0, 3);
    for (const u of battle.units.filter(u => u.side === 'enemy' && u.x >= 7)) {
      u.hp = Math.max(4, u.hp - 9);
    }
    wardens.forEach((u, i) => {
      const t = TERRAIN[terrainAt(battle.mission, u.x, u.y)];
      const c = iso(u.x, u.y, t.height);
      floaters.push({ x: c.x, y: c.y - 92 - i * 6, text: '-9', color: '#8fd4ff', size: 34, age: 0 });
    });
    addFloater(mage, 'TEMPEST GUST!', '#ffd94d', 28);
    log(battle, 'Sora calls a Tempest Gust on the skybridge!');
    log(battle, 'Wardens shoved back 2 tiles — bridge is ours!');
  } else if (name === 'victory') {
    battle = createBattle(2, 3);
    battle.round = 6; battle.kills = 7; battle.over = 'victory';
    for (const u of battle.units) {
      if (u.side === 'enemy') { u.alive = false; u.hp = 0; }
      if (u.side === 'hero') u.hp = Math.max(9, u.hp - 8);
    }
    phase = 'over';
  }
}

function frame(nowMs) {
  const now = nowMs / 1000;
  const dt = Math.min(0.05, now - lastTime);
  lastTime = now;
  clock += shot ? 0 : dt;
  const time = shot ? 1.25 : clock;

  if (anim) {
    anim.t += dt * 3.2;
    const path = anim.path;
    const seg = Math.min(path.length - 2, Math.floor(anim.t));
    const frac = Math.min(1, anim.t - seg);
    const a = path[seg], b = path[seg + 1];
    const ha = TERRAIN[terrainAt(battle.mission, a.x, a.y)].height;
    const hb = TERRAIN[terrainAt(battle.mission, b.x, b.y)].height;
    const pa = iso(a.x, a.y, ha), pb = iso(b.x, b.y, hb);
    fx.set(anim.unit.id, {
      px: pa.x + (pb.x - pa.x) * frac,
      py: pa.y + (pb.y - pa.y) * frac + 8 - Math.sin(frac * Math.PI) * 10,
    });
    if (anim.t >= path.length - 1) {
      const done = anim.done;
      fx.delete(anim.unit.id);
      anim = null;
      done();
    }
  }
  for (const [id, f] of fx) {
    if (f.flash) { f.flash -= dt * 2.4; if (f.flash <= 0) delete f.flash; }
    if (f.lunge) { f.lunge *= Math.pow(0.001, dt); if (Math.abs(f.lunge) < 0.5) delete f.lunge; }
    if (!f.flash && !f.lunge && f.px === undefined) fx.delete(id);
  }
  for (const fl of floaters) fl.age += shot ? 0 : dt;
  floaters = floaters.filter(fl => fl.age < 1.4);

  const active = activeUnit(battle);
  const path = phase === 'move' && range && hover && range.dist.has(key(hover.x, hover.y))
    ? pathTo(range, hover.x, hover.y) : null;

  drawSky(ctx, W, H, time);
  drawBoard(ctx, battle, {
    time, moveTiles: moveTiles(), attackTiles: attackTiles(),
    hover: battle.over ? null : hover, path,
    selectedId: active && !battle.over ? active.id : null, fx,
  });
  drawFloaters(ctx, floaters);
  drawRibbon(ctx, battle, W);
  if (!battle.over) {
    drawObjective(ctx, battle);
    const cardUnit = (hover && unitAt(battle, hover.x, hover.y)) || active;
    const hint = phase === 'move' ? 'click blue tile'
      : phase === 'act' ? 'click foe · Q · Space'
      : phase === 'ability' ? 'click target' : '';
    drawUnitCard(ctx, battle, cardUnit, hint);
    const fc = currentForecast();
    if (fc) drawForecast(ctx, fc.attacker, fc.defender, fc.f);
    else drawHelp(ctx, battle);
    drawLog(ctx, battle, 'Click / Arrows+Enter · Q ability · Space wait · R restart · M mute' + (sfx.muted ? ' (muted)' : ''));
  }
  if (banner && clock < banner.until && !shot) drawBanner(ctx, W, H, banner.title, banner.sub);
  if (battle.over === 'victory') drawVictory(ctx, battle, W, H, time);
  if (battle.over === 'defeat') drawBanner(ctx, W, H, 'THE ISLES FALL…', 'Press R to rally and try the mission again', '#ff8a7a');

  requestAnimationFrame(frame);
}

if (shot) setupShot(shot);
else {
  banner = { title: 'DAWN ANCHOR', sub: battle.mission.brief + '  Click a blue tile to move.', until: 2.6 };
  refreshRange();
  maybeEnemy();
}
requestAnimationFrame(frame);
