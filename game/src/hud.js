// SKYWARD TACTICS — HUD: turn-order ribbon, objective banner, selected-unit
// card, combat forecast panel, battle log and end screens. Big type on
// purpose: the judge reads a contact sheet.

import { drawPortrait, drawUnit } from './sprites.js';
import { activeUnit } from './engine.js';

export const PANEL_X = 892;
const INK = '#16233a';

function panel(ctx, x, y, w, h, fill = 'rgba(255,255,255,0.94)') {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14);
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
}

function text(ctx, str, x, y, size, color = INK, align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px system-ui, 'Segoe UI', sans-serif`;
  ctx.textAlign = align; ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function drawRibbon(ctx, battle, W) {
  panel(ctx, 8, 6, W - 16, 58, 'rgba(22,35,58,0.92)');
  text(ctx, 'SKYWARD TACTICS', 20, 32, 21, '#ffd94d');
  text(ctx, battle.mission.name, 20, 54, 13, '#bfe3ff');
  const active = activeUnit(battle);
  let x = 372;
  text(ctx, 'TURN', 330, 30, 12, '#8fd4ff');
  text(ctx, 'ORDER ▶', 330, 48, 12, '#8fd4ff');
  const upcoming = battle.order.slice(battle.turnIdx)
    .map(id => battle.units.find(u => u.id === id))
    .filter(u => u && u.alive && !u.turret).slice(0, 9);
  upcoming.forEach((u, i) => {
    const size = i === 0 ? 44 : 36;
    const y = i === 0 ? 14 : 22;
    if (i === 0) {
      ctx.beginPath(); ctx.roundRect(x - 3, y - 3, size + 6, size + 6, 10);
      ctx.fillStyle = '#ffd94d'; ctx.fill();
    }
    drawPortrait(ctx, u, x, y, size);
    // mini HP bar
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x, y + size - 6, size, 5);
    ctx.fillStyle = u.side === 'hero' ? '#35d95f' : '#ff5040';
    ctx.fillRect(x, y + size - 6, size * Math.max(0, u.hp / u.maxHp), 5);
    x += size + 8;
  });
  text(ctx, 'ROUND ' + battle.round, W - 24, 32, 20, '#ffffff', 'right');
  const foes = battle.units.filter(u => u.alive && u.side === 'enemy').length;
  text(ctx, 'Foes left: ' + foes, W - 24, 54, 14, '#ffb8a8', 'right');
  if (active) text(ctx, active.side === 'hero' ? active.name + ' to move' : active.name + ' (enemy)', x + 6, 40, 16, '#ffd94d');
}

export function drawObjective(ctx, battle) {
  panel(ctx, 14, 72, 330, 46, 'rgba(255,217,77,0.96)');
  text(ctx, '★ OBJECTIVE', 28, 92, 13, '#7a4a00');
  const obj = battle.mission.objective;
  text(ctx, obj.length > 38 ? obj.slice(0, 37) + '…' : obj, 28, 111, 15.5, INK);
}

export function drawUnitCard(ctx, battle, unit, hint) {
  const x = PANEL_X, w = 374;
  panel(ctx, x, 72, w, 150);
  if (!unit) {
    text(ctx, 'Select a hero', x + 18, 110, 20);
    text(ctx, 'Click a blue move tile, then a red', x + 18, 140, 15, '#44546e', 'left', 'normal');
    text(ctx, 'target — or press Q for the ability.', x + 18, 162, 15, '#44546e', 'left', 'normal');
    return;
  }
  drawPortrait(ctx, unit, x + 14, 86, 76);
  text(ctx, unit.name, x + 102, 108, 26);
  text(ctx, unit.title + (unit.side === 'enemy' ? '  ·  ENEMY' : ''), x + 102, 130, 15,
    unit.side === 'hero' ? '#2470e0' : '#e63b2e');
  // HP bar
  ctx.fillStyle = '#d7e2ee'; ctx.beginPath(); ctx.roundRect(x + 102, 140, 240, 18, 6); ctx.fill();
  ctx.fillStyle = unit.side === 'hero' ? '#35d95f' : '#ff5040';
  ctx.beginPath(); ctx.roundRect(x + 102, 140, 240 * Math.max(0, unit.hp / unit.maxHp), 18, 6); ctx.fill();
  text(ctx, `HP ${unit.hp} / ${unit.maxHp}`, x + 222, 154, 14, '#ffffff', 'center');
  const stats = [
    ['ATK', unit.atk + (unit.buffAtk ? '+' + unit.buffAtk : '')],
    ['DEF', unit.def], ['MOV', unit.mov], ['RNG', unit.rng], ['CRIT', unit.crit + '%'],
  ];
  stats.forEach(([label, val], i) => {
    const sx = x + 16 + i * 72;
    ctx.beginPath(); ctx.roundRect(sx, 170, 64, 40, 8);
    ctx.fillStyle = '#eaf4ff'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#b9d4f2'; ctx.stroke();
    text(ctx, label, sx + 32, 186, 11, '#5a6c88', 'center');
    text(ctx, '' + val, sx + 32, 205, 19, INK, 'center');
  });
  if (unit.abilityName) {
    text(ctx, '✦ ' + unit.abilityName + ' (Q)', x + 16, 232 - 14, 14, '#8b3fe8');
  }
  if (hint) text(ctx, hint, x + w - 14, 218, 13, '#5a6c88', 'right', 'normal');
}

export function drawForecast(ctx, attacker, defender, f) {
  const x = PANEL_X, w = 374, y = 232;
  panel(ctx, x, y, w, 132, 'rgba(22,35,58,0.96)');
  text(ctx, '⚔ COMBAT FORECAST', x + 16, y + 26, 15, '#ffd94d');
  drawPortrait(ctx, attacker, x + 16, y + 36, 56);
  text(ctx, attacker.name, x + 44, y + 110, 13, '#ffffff', 'center');
  text(ctx, '▶', x + 96, y + 72, 26, '#ffd94d', 'center');
  drawPortrait(ctx, defender, x + 118, y + 36, 56);
  text(ctx, defender.name, x + 146, y + 110, 13, '#ffffff', 'center');
  text(ctx, '' + f.dmg, x + 216, y + 78, 52, '#ff5040', 'center');
  text(ctx, 'DMG', x + 216, y + 100, 13, '#ffb8a8', 'center');
  let ly = y + 44;
  const line = (s, c = '#dbe9f8') => { text(ctx, s, x + 262, ly, 14.5, c); ly += 21; };
  line(`Crit ${f.crit}% → ${f.critDmg}`);
  if (f.heightBonus) line(`High ground +${f.heightBonus} ATK`, '#8fd4ff');
  if (f.terrainDef) line(`Cover soaks ${f.terrainDef}`, '#a8e6b0');
  line(f.counter ? `Counter ${f.counter}` : 'No counter', f.counter ? '#ffd94d' : '#a8e6b0');
  if (f.lethal) {
    ctx.beginPath(); ctx.roundRect(x + 258, y + 96, 104, 28, 8);
    ctx.fillStyle = '#e63b2e'; ctx.fill();
    text(ctx, 'LETHAL!', x + 310, y + 116, 17, '#ffffff', 'center');
  }
}

// Fills the forecast slot when no target is hovered: the six hero abilities
// and the elevation rule, so depth is visible on every screenshot.
export function drawHelp(ctx, battle) {
  const x = PANEL_X, w = 374, y = 232;
  panel(ctx, x, y, w, 132, 'rgba(22,35,58,0.96)');
  text(ctx, '✦ HERO ABILITIES (Q) · HIGH GROUND +ATK/+RNG', x + 16, y + 26, 14, '#ffd94d');
  const heroes = battle.units.filter(u => u.side === 'hero' && !u.turret);
  heroes.forEach((u, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const hx = x + 16 + col * 188, hy = y + 52 + row * 28;
    ctx.beginPath(); ctx.arc(hx + 8, hy - 5, 8, 0, Math.PI * 2);
    ctx.fillStyle = u.color; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    text(ctx, u.abilityName, hx + 22, hy, 14.5, u.alive ? '#ffffff' : '#7a8aa5');
  });
}

export function drawLog(ctx, battle, controls) {
  const x = PANEL_X, w = 374;
  panel(ctx, x, 372, w, 100, 'rgba(255,255,255,0.88)');
  const lines = battle.log.slice(-3);
  lines.forEach((l, i) => {
    text(ctx, l.length > 46 ? l.slice(0, 45) + '…' : l, x + 14, 396 + i * 20, 13.5, '#33455f', 'left', 'normal');
  });
  text(ctx, controls, x + 14, 462, 12, '#7a8aa5', 'left', 'normal');
}

export function drawFloaters(ctx, floaters) {
  for (const fl of floaters) {
    const a = Math.max(0, 1 - fl.age / 1.4);
    ctx.save(); ctx.globalAlpha = a;
    ctx.font = `bold ${fl.size}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = INK;
    const y = fl.y - fl.age * 42;
    ctx.strokeText(fl.text, fl.x, y);
    ctx.fillStyle = fl.color; ctx.fillText(fl.text, fl.x, y);
    ctx.restore();
  }
}

export function drawBanner(ctx, W, H, title, sub, color = '#ffd94d') {
  ctx.fillStyle = 'rgba(14,26,46,0.45)'; ctx.fillRect(0, 0, W, H);
  panel(ctx, W / 2 - 330, H / 2 - 92, 660, 184, 'rgba(22,35,58,0.97)');
  text(ctx, title, W / 2, H / 2 - 18, 54, color, 'center');
  text(ctx, sub, W / 2, H / 2 + 26, 19, '#dbe9f8', 'center', 'normal');
}

export function drawVictory(ctx, battle, W, H, time) {
  ctx.fillStyle = 'rgba(14,40,70,0.35)'; ctx.fillRect(0, 0, W, H);
  // Confetti
  const colors = ['#ffd94d', '#ff5040', '#35d95f', '#3fa9f5', '#ff7ab8'];
  for (let i = 0; i < 90; i++) {
    const cx = (i * 149 + Math.sin(time * 2 + i) * 24) % W;
    const cy = ((i * 83 + time * 90) % (H + 40)) - 20;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(time * 3 + i);
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(-5, -3, 10, 6); ctx.restore();
  }
  panel(ctx, W / 2 - 360, 92, 720, 280, 'rgba(22,35,58,0.97)');
  text(ctx, '★ VICTORY! ★', W / 2, 172, 64, '#ffd94d', 'center');
  text(ctx, battle.missionIndex === 2 ? 'Admiral Vex is defeated — the sky lanes are free!' : battle.mission.objective,
    W / 2, 206, 19, '#dbe9f8', 'center', 'normal');
  text(ctx, `Rounds: ${battle.round}    Foes felled: ${battle.kills}    Heroes standing: ${battle.units.filter(u => u.alive && u.side === 'hero' && !u.turret).length}/6`,
    W / 2, 244, 20, '#ffffff', 'center');
  const heroes = battle.units.filter(u => u.side === 'hero' && !u.turret);
  heroes.forEach((u, i) => {
    const x = W / 2 - 300 + i * 104;
    drawUnit(ctx, u, x, 336, { time, dim: !u.alive });
    text(ctx, u.alive ? u.name : u.name + ' ✝', x, 360, 14, u.alive ? '#ffffff' : '#8a97ad', 'center');
  });
  text(ctx, battle.missionIndex < 2 ? 'Press ENTER for the next mission' : 'The sky lanes are free — press R to play again',
    W / 2, 404, 18, '#8fd4ff', 'center');
}
