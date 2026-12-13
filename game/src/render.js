// SKYWARD TACTICS — isometric renderer: bright sky, floating-isle board,
// terrain detail, move/attack highlights and big readable units.

import { TILE_W, TILE_H, BOARD_W, BOARD_H, TERRAIN, terrainAt } from './data.js';
import { drawUnit } from './sprites.js';

export const ORIGIN = { x: 428, y: 86 };

export function iso(x, y, height = 0) {
  return {
    x: ORIGIN.x + (x - y) * (TILE_W / 2),
    y: ORIGIN.y + (x + y) * (TILE_H / 2) - height * 13,
  };
}

// Inverse iso pick: find the tile whose diamond contains the point.
export function pickTile(battle, px, py) {
  let best = null, bestD = Infinity;
  for (let y = 0; y < BOARD_H; y++) for (let x = 0; x < BOARD_W; x++) {
    const t = TERRAIN[terrainAt(battle.mission, x, y)];
    const c = iso(x, y, t.height);
    const d = Math.abs(px - c.x) / (TILE_W / 2) + Math.abs(py - c.y) / (TILE_H / 2);
    if (d < 1 && d < bestD) { bestD = d; best = { x, y }; }
  }
  return best;
}

function diamond(ctx, cx, cy, w, h) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - h / 2); ctx.lineTo(cx + w / 2, cy);
  ctx.lineTo(cx, cy + h / 2); ctx.lineTo(cx - w / 2, cy);
  ctx.closePath();
}

function cloud(ctx, x, y, s, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = '#ffffff';
  for (const [dx, dy, r] of [[0, 0, 26], [-30, 6, 19], [30, 6, 20], [-8, -10, 18], [14, -8, 16]]) {
    ctx.beginPath(); ctx.ellipse(x + dx * s, y + dy * s, r * s, r * 0.55 * s, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawSky(ctx, W, H, time) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#3fa9f5'); g.addColorStop(0.55, '#8fd4ff'); g.addColorStop(1, '#dff6ff');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Sun with rays
  ctx.save(); ctx.translate(76, 92);
  ctx.fillStyle = 'rgba(255,217,77,0.35)';
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.beginPath(); ctx.moveTo(34, -6); ctx.lineTo(58, 0); ctx.lineTo(34, 6); ctx.closePath(); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd94d'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#e8a81c'; ctx.stroke();
  ctx.restore();
  const drift = (time * 6) % 1400;
  cloud(ctx, 180 + drift * 0.3, 66, 0.9, 0.9);
  cloud(ctx, 700 - drift * 0.2, 52, 0.7, 0.8);
  cloud(ctx, 90, 430, 1.5, 0.95);
  cloud(ctx, 420, 462, 1.7, 0.95);
  cloud(ctx, 820, 448, 1.4, 0.9);
  cloud(ctx, 120, 300, 0.8, 0.55);
  cloud(ctx, 840, 210, 0.7, 0.5);
  // Distant islets
  for (const [x, y, s] of [[150, 190, 1], [830, 130, 0.8], [60, 350, 0.7]]) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    diamond(ctx, 0, 0, 110, 44); ctx.fillStyle = '#57c84b'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-55, 0); ctx.lineTo(0, 52); ctx.lineTo(55, 0); ctx.closePath();
    ctx.fillStyle = '#9a6a42'; ctx.fill();
    ctx.fillStyle = '#20703c';
    ctx.beginPath(); ctx.moveTo(-8, -34); ctx.lineTo(8, -34); ctx.lineTo(0, -58); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

function drawTileDetail(ctx, kind, cx, cy, x, y, time) {
  const seed = (x * 37 + y * 91) % 5;
  if (kind === 'grass') {
    ctx.strokeStyle = '#2f8f2a'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const gx = cx - 18 + ((seed * 13 + i * 11) % 36), gy = cy - 4 + ((seed + i * 3) % 9);
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 2, gy - 7);
      ctx.moveTo(gx + 3, gy); ctx.lineTo(gx + 5, gy - 6); ctx.stroke();
    }
    if (seed === 0) { ctx.fillStyle = '#ff7ab8'; ctx.beginPath(); ctx.arc(cx + 12, cy + 3, 3.4, 0, 7); ctx.fill(); }
    if (seed === 2) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx - 14, cy + 2, 3, 0, 7); ctx.fill(); }
  } else if (kind === 'forest') {
    for (const [dx, dy, s] of [[-14, 2, 0.85], [12, -2, 1], [0, 6, 0.7]]) {
      ctx.fillStyle = '#7a4a21'; ctx.fillRect(cx + dx - 2.5, cy + dy - 8 * s, 5, 9 * s);
      ctx.fillStyle = '#177245';
      ctx.beginPath(); ctx.moveTo(cx + dx - 13 * s, cy + dy - 6 * s);
      ctx.lineTo(cx + dx + 13 * s, cy + dy - 6 * s); ctx.lineTo(cx + dx, cy + dy - 34 * s);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#22a35c';
      ctx.beginPath(); ctx.moveTo(cx + dx - 9 * s, cy + dy - 18 * s);
      ctx.lineTo(cx + dx + 9 * s, cy + dy - 18 * s); ctx.lineTo(cx + dx, cy + dy - 40 * s);
      ctx.closePath(); ctx.fill();
    }
  } else if (kind === 'stone') {
    ctx.strokeStyle = 'rgba(90,105,120,0.55)'; ctx.lineWidth = 1.6;
    diamond(ctx, cx, cy, TILE_W * 0.55, TILE_H * 0.55); ctx.stroke();
  } else if (kind === 'bridge') {
    ctx.strokeStyle = '#9a6428'; ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 14 - 10, cy - 8 + Math.abs(i) * 2);
      ctx.lineTo(cx + i * 14 + 10, cy + 8 - Math.abs(i) * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(cx - 34, cy - 14, 5, 12); ctx.fillRect(cx + 29, cy - 14, 5, 12);
  } else if (kind === 'ruin' || kind === 'peak') {
    ctx.fillStyle = kind === 'peak' ? '#ffffff' : '#cfc09a';
    ctx.beginPath(); ctx.moveTo(cx - 16, cy + 6); ctx.lineTo(cx, cy - 16); ctx.lineTo(cx + 16, cy + 6);
    ctx.closePath(); ctx.fill();
    if (kind === 'ruin') {
      ctx.fillStyle = '#e8dcbc'; ctx.fillRect(cx - 20, cy - 22, 7, 24); ctx.fillRect(cx + 13, cy - 18, 7, 20);
      ctx.fillStyle = '#bfae7e'; ctx.fillRect(cx - 22, cy - 26, 11, 5); ctx.fillRect(cx + 11, cy - 22, 11, 5);
    }
  } else if (kind === 'water') {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.2;
    const wob = Math.sin(time * 2 + x + y) * 2;
    ctx.beginPath(); ctx.arc(cx - 10, cy + wob, 9, 0.2, 2.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + 14, cy + 4 - wob, 7, 0.2, 2.6); ctx.stroke();
  } else if (kind === 'anchor') {
    ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, cy + 4); ctx.lineTo(cx, cy - 30); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy - 36, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd94d'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = '#8a6420'; ctx.stroke();
    ctx.fillStyle = '#e63b2e';
    ctx.beginPath(); ctx.moveTo(cx, cy - 28); ctx.lineTo(cx + 20, cy - 23); ctx.lineTo(cx, cy - 17);
    ctx.closePath(); ctx.fill();
  }
}

export function drawBoard(ctx, battle, view) {
  const { time, moveTiles, attackTiles, hover, path, selectedId } = view;
  // Island underside (rock cone under the whole board)
  const left = iso(0, BOARD_H - 1), right = iso(BOARD_W - 1, 0), bottom = iso(BOARD_W - 1, BOARD_H - 1);
  ctx.beginPath();
  ctx.moveTo(left.x - 40, left.y + 6);
  ctx.lineTo(bottom.x, bottom.y + 96);
  ctx.lineTo(right.x + 40, right.y + 6);
  ctx.lineTo(bottom.x, bottom.y + 30);
  ctx.closePath();
  const rock = ctx.createLinearGradient(0, bottom.y, 0, bottom.y + 100);
  rock.addColorStop(0, '#a9764a'); rock.addColorStop(1, '#6e4525');
  ctx.fillStyle = rock; ctx.fill();
  ctx.strokeStyle = 'rgba(80,50,25,0.5)'; ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(left.x - 40 + i * 90, left.y + 14 + i * 10);
    ctx.lineTo(bottom.x - 30 + i * 22, bottom.y + 92);
    ctx.stroke();
  }

  // Tiles back-to-front
  for (let s = 0; s <= BOARD_W + BOARD_H - 2; s++) {
    for (let x = 0; x < BOARD_W; x++) {
      const y = s - x;
      if (y < 0 || y >= BOARD_H) continue;
      const kind = terrainAt(battle.mission, x, y);
      if (kind === 'gap') continue;
      const t = TERRAIN[kind];
      const c = iso(x, y, t.height);
      const lift = t.height * 13;
      if (lift > 0) { // cliff faces
        ctx.beginPath();
        ctx.moveTo(c.x - TILE_W / 2, c.y); ctx.lineTo(c.x, c.y + TILE_H / 2);
        ctx.lineTo(c.x, c.y + TILE_H / 2 + lift); ctx.lineTo(c.x - TILE_W / 2, c.y + lift);
        ctx.closePath(); ctx.fillStyle = '#8a5f38'; ctx.fill();
        ctx.beginPath();
        ctx.moveTo(c.x + TILE_W / 2, c.y); ctx.lineTo(c.x, c.y + TILE_H / 2);
        ctx.lineTo(c.x, c.y + TILE_H / 2 + lift); ctx.lineTo(c.x + TILE_W / 2, c.y + lift);
        ctx.closePath(); ctx.fillStyle = '#75502e'; ctx.fill();
      }
      diamond(ctx, c.x, c.y, TILE_W, TILE_H);
      ctx.fillStyle = (x + y) % 2 && kind === 'grass' ? '#4cb944' : t.top;
      ctx.fill();
      ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(25,60,35,0.35)'; ctx.stroke();
      drawTileDetail(ctx, kind, c.x, c.y, x, y, time);

      const k = x + ',' + y;
      if (moveTiles && moveTiles.has(k)) {
        diamond(ctx, c.x, c.y, TILE_W - 6, TILE_H - 3);
        ctx.fillStyle = 'rgba(30,130,255,0.58)'; ctx.fill();
        ctx.lineWidth = 2.6; ctx.strokeStyle = '#ffffff'; ctx.stroke();
        ctx.beginPath(); ctx.arc(c.x, c.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff'; ctx.fill();
      }
      if (attackTiles && attackTiles.has(k)) {
        diamond(ctx, c.x, c.y, TILE_W - 6, TILE_H - 3);
        ctx.fillStyle = 'rgba(255,60,40,0.45)'; ctx.fill();
        ctx.lineWidth = 2.4; ctx.strokeStyle = '#ffd0c8'; ctx.stroke();
      }
      if (hover && hover.x === x && hover.y === y) {
        diamond(ctx, c.x, c.y, TILE_W - 2, TILE_H - 1);
        ctx.lineWidth = 3.4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      }
    }
  }

  // Path dots
  if (path && path.length > 1) {
    ctx.fillStyle = '#ffffff';
    for (const p of path.slice(1)) {
      const t = TERRAIN[terrainAt(battle.mission, p.x, p.y)];
      const c = iso(p.x, p.y, t.height);
      ctx.beginPath(); ctx.arc(c.x, c.y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#2470e0'; ctx.stroke();
    }
  }

  // Units sorted by depth
  const units = battle.units.filter(u => u.alive).sort((a, b) => (a.x + a.y) - (b.x + b.y));
  for (const u of units) {
    const t = TERRAIN[terrainAt(battle.mission, u.x, u.y)];
    const c = iso(u.x, u.y, t.height);
    const fx = view.fx && view.fx.get(u.id);
    const px = fx && fx.px !== undefined ? fx.px : c.x;
    const py = fx && fx.py !== undefined ? fx.py : c.y + 8;
    if (u.id === selectedId) {
      const pulse = 1 + Math.sin(time * 5) * 0.06;
      diamond(ctx, c.x, c.y + 4, TILE_W * 0.92 * pulse, TILE_H * 0.92 * pulse);
      ctx.lineWidth = 4; ctx.strokeStyle = '#ffd94d'; ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(c.x - 10, py - 96); ctx.lineTo(c.x + 10, py - 96); ctx.lineTo(c.x, py - 82);
      ctx.closePath(); ctx.fillStyle = '#ffd94d'; ctx.fill();
      ctx.lineWidth = 2.2; ctx.strokeStyle = '#1d2433'; ctx.stroke();
    }
    drawUnit(ctx, u, px, py, { time, dim: u.acted && u.side === 'hero', lunge: fx ? fx.lunge : 0, flash: fx ? fx.flash : 0 });
    drawUnitBars(ctx, u, px, py);
  }
}

function drawUnitBars(ctx, u, px, py) {
  const w = 46, x = px - w / 2, y = py - 84;
  ctx.fillStyle = 'rgba(15,25,40,0.85)';
  ctx.beginPath(); ctx.roundRect(x - 2, y - 2, w + 4, 12, 4); ctx.fill();
  const frac = Math.max(0, u.hp / u.maxHp);
  ctx.fillStyle = u.side === 'hero' ? '#35d95f' : '#ff5040';
  if (frac < 0.3) ctx.fillStyle = '#ffb020';
  ctx.fillRect(x, y, w * frac, 8);
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
  ctx.fillText(u.hp + '', px, y + 8);
  // Class pip
  ctx.beginPath(); ctx.arc(px + w / 2 + 7, y + 4, 7, 0, Math.PI * 2);
  ctx.fillStyle = u.color; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#1d2433'; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 9px system-ui, sans-serif';
  ctx.fillText(u.title[0], px + w / 2 + 7, y + 7.5);
  if (u.boss) {
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillStyle = '#ffd94d'; ctx.strokeStyle = '#1d2433'; ctx.lineWidth = 3;
    ctx.strokeText('★ BOSS ★', px, y - 8);
    ctx.fillText('★ BOSS ★', px, y - 8);
  }
}
