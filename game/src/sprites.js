// SKYWARD TACTICS — procedural unit sprites. Every class gets a distinct
// silhouette, weapon and banner colour, drawn large with a thick outline so
// units read clearly even on a small contact sheet.

const OUTLINE = '#1d2433';

function poly(ctx, pts, fill) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = OUTLINE; ctx.stroke();
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = OUTLINE; ctx.stroke();
}

function limb(ctx, x1, y1, x2, y2, w, color) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.strokeStyle = color; ctx.stroke();
  ctx.lineWidth = w + 2.4; ctx.strokeStyle = 'rgba(29,36,51,0.0)'; ctx.stroke();
}

function drawWeapon(ctx, unit, bob) {
  const c = unit.color, a = unit.accent;
  ctx.save();
  ctx.translate(14, -30 + bob);
  switch (unit.weapon) {
    case 'saber':
      limb(ctx, 0, 0, 6, -8, 5, '#8a5a2b');
      poly(ctx, [[6, -8], [22, -26], [26, -22], [12, -4]], '#e8f2fb');
      break;
    case 'lance':
      limb(ctx, -4, 8, 20, -30, 4.5, '#8a5a2b');
      poly(ctx, [[20, -30], [30, -40], [24, -24]], '#e8f2fb');
      poly(ctx, [[14, -20], [26, -16], [15, -10]], a); // pennant
      break;
    case 'bow':
      ctx.beginPath(); ctx.arc(6, -8, 17, -1.25, 1.25);
      ctx.lineWidth = 4.5; ctx.strokeStyle = '#7a4a21'; ctx.stroke();
      limb(ctx, 12, -22, 12, 6, 1.6, '#ffffff');
      limb(ctx, 2, -8, 20, -8, 2.4, '#c9a35a');
      poly(ctx, [[20, -11], [27, -8], [20, -5]], '#e8f2fb');
      break;
    case 'staff':
      limb(ctx, 2, 10, 8, -26, 4.5, '#5a3a1a');
      circle(ctx, 9, -32, 8, a);
      circle(ctx, 6, -35, 2.6, '#ffffff');
      break;
    case 'wrench':
      limb(ctx, 0, 2, 12, -14, 5.5, '#9aa5b1');
      circle(ctx, 15, -17, 6.5, '#c7d2dd');
      circle(ctx, 15, -17, 3, c);
      break;
    case 'lantern':
      limb(ctx, 0, 0, 8, -12, 3, '#5a3a1a');
      poly(ctx, [[2, -12], [15, -12], [17, 2], [0, 2]], '#ffd94d');
      circle(ctx, 8.5, -5, 3.4, '#fff3b0');
      break;
    case 'axe':
      limb(ctx, 0, 6, 10, -20, 5, '#5a3a1a');
      poly(ctx, [[10, -22], [26, -18], [24, -4], [11, -8]], '#c7d2dd');
      break;
    case 'crossbow':
      limb(ctx, -2, -2, 20, -6, 6, '#7a4a21');
      limb(ctx, 14, -16, 14, 4, 4.5, '#9a6a35');
      limb(ctx, 0, -4, 24, -6, 2, '#e8f2fb');
      break;
    case 'hammer':
      limb(ctx, 0, 8, 12, -18, 5.5, '#5a3a1a');
      poly(ctx, [[4, -30], [26, -30], [26, -14], [4, -14]], '#6b7686');
      poly(ctx, [[4, -30], [26, -30], [26, -24], [4, -24]], a);
      break;
    case 'orb':
      circle(ctx, 10, -14, 9, a);
      circle(ctx, 7, -17, 3, '#ffffff');
      break;
    case 'fangs':
      break; // drawn with the hound body
    case 'turret':
      break;
  }
  ctx.restore();
}

function drawHat(ctx, unit, bob) {
  const c = unit.color, a = unit.accent;
  ctx.save();
  ctx.translate(0, -52 + bob);
  switch (unit.cls) {
    case 'captain': // bicorne with gold trim + feather
      poly(ctx, [[-16, 2], [16, 2], [10, -9], [-10, -9]], '#23233d');
      poly(ctx, [[-16, 2], [16, 2], [14, -2], [-14, -2]], a);
      poly(ctx, [[10, -8], [20, -22], [13, -6]], '#3fe8c9');
      break;
    case 'lancer': // winged helm
      poly(ctx, [[-11, 3], [11, 3], [8, -10], [-8, -10]], '#c7d2dd');
      poly(ctx, [[-10, -6], [-24, -16], [-12, 0]], a);
      poly(ctx, [[10, -6], [24, -16], [12, 0]], a);
      break;
    case 'archer': // green hood
      poly(ctx, [[-12, 4], [12, 4], [6, -14], [-4, -14]], c);
      break;
    case 'mage': // tall pointed hat
      poly(ctx, [[-15, 3], [15, 3], [4, -30]], c);
      poly(ctx, [[-15, 3], [15, 3], [12, -3], [-12, -3]], a);
      circle(ctx, 4, -30, 3.4, a);
      break;
    case 'engineer': // brass goggles on a cap
      poly(ctx, [[-12, 3], [12, 3], [9, -8], [-9, -8]], '#7a4a21');
      circle(ctx, -5.5, -1, 4.6, '#bfe3ff');
      circle(ctx, 5.5, -1, 4.6, '#bfe3ff');
      break;
    case 'medic': // white cap, red cross
      poly(ctx, [[-12, 3], [12, 3], [9, -9], [-9, -9]], '#ffffff');
      ctx.fillStyle = '#e63b2e';
      ctx.fillRect(-2, -8, 4, 9); ctx.fillRect(-4.5, -5.5, 9, 4);
      break;
    case 'boss': // admiral bicorne, bigger, skull badge
      poly(ctx, [[-19, 3], [19, 3], [12, -12], [-12, -12]], '#14142a');
      poly(ctx, [[-19, 3], [19, 3], [16, -2], [-16, -2]], a);
      circle(ctx, 0, -7, 4.6, '#ffffff');
      break;
    case 'brute':
      poly(ctx, [[-13, 3], [13, 3], [10, -8], [-10, -8]], '#6b7686');
      poly(ctx, [[-13, -2], [-20, -12], [-9, -7]], '#e8f2fb');
      poly(ctx, [[13, -2], [20, -12], [9, -7]], '#e8f2fb');
      break;
    case 'hexer':
      poly(ctx, [[-13, 4], [13, 4], [2, -24]], c);
      break;
    default:
      poly(ctx, [[-11, 3], [11, 3], [7, -8], [-7, -8]], c);
  }
  ctx.restore();
}

// Draw one unit centred on (x, y) = ground point. scale ~1 => ~72px tall.
export function drawUnit(ctx, unit, x, y, opts = {}) {
  const t = opts.time || 0;
  const bob = Math.sin(t * 3 + unit.id * 1.7) * 1.6;
  const lunge = opts.lunge || 0;
  const flash = opts.flash || 0;
  ctx.save();
  ctx.translate(x + lunge, y);
  if (opts.dim) ctx.globalAlpha = 0.55;

  // Ground shadow
  ctx.beginPath(); ctx.ellipse(0, 2, 22, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20,40,60,0.35)'; ctx.fill();

  if (unit.weapon === 'turret') {
    poly(ctx, [[-16, 0], [16, 0], [11, -20], [-11, -20]], unit.color);
    circle(ctx, 0, -26, 12, '#e0a83d');
    limb(ctx, 6, -28, 26, -34, 7, '#5a3a1a');
    circle(ctx, 0, -26, 5, '#e63b2e');
    ctx.restore();
    return;
  }
  if (unit.cls === 'hound') {
    // Brass gear-hound: body, gear wheel, jaw.
    poly(ctx, [[-20, -14], [14, -18], [20, -6], [-14, -2]], unit.color);
    circle(ctx, -12, -6, 8, '#c98a2d');
    circle(ctx, 12, -6, 8, '#c98a2d');
    poly(ctx, [[14, -20], [30, -16], [28, -6], [16, -8]], '#aab3bf');
    poly(ctx, [[24, -8], [27, -2], [21, -6]], '#ffffff');
    circle(ctx, 20, -15, 2.6, '#e63b2e');
    poly(ctx, [[-20, -16], [-30, -26], [-24, -12]], unit.accent);
    ctx.restore();
    return;
  }

  const big = unit.boss || unit.cls === 'brute' ? 1.18 : 1;
  ctx.scale(big, big);
  // Cape behind heroes / boss
  if (unit.side === 'hero' || unit.boss) {
    poly(ctx, [[-9, -44 + bob], [-24, -6], [-6, -10]], unit.side === 'hero' ? '#f5f8fb' : '#7a1f2b');
  }
  // Legs + boots
  limb(ctx, -5, -16, -8, -1, 7, '#2e3a4d');
  limb(ctx, 5, -16, 9, -1, 7, '#2e3a4d');
  poly(ctx, [[-14, 0], [-3, 0], [-3, -5], [-13, -5]], '#1d2433');
  poly(ctx, [[4, 0], [15, 0], [14, -5], [5, -5]], '#1d2433');
  // Torso: trapezoid coat in class colour with accent sash
  poly(ctx, [[-13, -16], [13, -16], [10, -42 + bob], [-10, -42 + bob]], unit.color);
  poly(ctx, [[-11, -30 + bob], [11, -36 + bob], [11, -29 + bob], [-11, -23 + bob]], unit.accent);
  // Belt + buckle
  ctx.fillStyle = '#3a2a16'; ctx.fillRect(-12, -19, 24, 5);
  ctx.fillStyle = '#ffd94d'; ctx.fillRect(-3, -19, 6, 5);
  // Arms
  limb(ctx, -10, -38 + bob, -17, -22 + bob, 7, unit.color);
  limb(ctx, 10, -38 + bob, 16, -28 + bob, 7, unit.color);
  circle(ctx, -17, -21 + bob, 4.4, '#f2c48d');
  circle(ctx, 16, -27 + bob, 4.4, '#f2c48d');
  // Head
  circle(ctx, 0, -50 + bob, 10.5, unit.cls === 'hexer' ? '#c9f2e4' : '#f2c48d');
  ctx.fillStyle = OUTLINE;
  ctx.fillRect(-5.5, -52 + bob, 3, 3.4);
  ctx.fillRect(2.5, -52 + bob, 3, 3.4);
  if (unit.boss) { ctx.fillRect(-4, -44 + bob, 8, 2.4); } // grim mouth
  drawHat(ctx, unit, bob);
  drawWeapon(ctx, unit, bob);

  if (flash > 0) {
    ctx.globalAlpha = flash * 0.7;
    circle(ctx, 0, -34, 26, '#ffffff');
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// Small portrait chip for the turn-order ribbon / cards.
export function drawPortrait(ctx, unit, x, y, size) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, 8);
  ctx.fillStyle = unit.side === 'hero' ? '#dff2ff' : '#ffe0d6';
  ctx.fill();
  ctx.lineWidth = 2.4; ctx.strokeStyle = OUTLINE; ctx.stroke();
  ctx.clip();
  const s = size / 78;
  ctx.translate(x + size / 2, y + size - 2 - (unit.cls === 'hound' ? size * 0.42 : 0));
  ctx.scale(s, s);
  drawUnit(ctx, unit, 0, 0, { time: 0.4 });
  ctx.restore();
}
