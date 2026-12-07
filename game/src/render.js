// Mothlight — render.js
// One job: everything the eye sees — the painted scenes, Pip, Miso, the
// hotspot glints, the beam of the lit lantern. All art is drawn here with
// canvas shapes; no image file is loaded, so the game runs fully offline.

import { FLOOR_Y, STAGE_H, STAGE_W } from './config.js';
import { flag, hasItem } from './state.js';
import { visibleHotspots } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function plankWall(ctx, base, dark) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, STAGE_W, FLOOR_Y);
  ctx.fillStyle = dark;
  for (let y = 48; y < FLOOR_Y; y += 64) ctx.fillRect(0, y, STAGE_W, 3);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 14; i++) {
    const x = ((i * 173) % STAGE_W);
    ctx.fillRect(x, 0, 2, FLOOR_Y);
  }
}

function floorboards(ctx) {
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(0, FLOOR_Y, STAGE_W, STAGE_H - FLOOR_Y);
  ctx.fillStyle = '#5a3c25';
  for (let y = FLOOR_Y + 26; y < STAGE_H; y += 30) ctx.fillRect(0, y, STAGE_W, 3);
  ctx.fillStyle = 'rgba(255,220,160,0.08)';
  ctx.fillRect(0, FLOOR_Y, STAGE_W, 6);
}

function moonWindow(ctx, x, y, w, h, t) {
  // frame
  ctx.fillStyle = '#3a2a1c';
  rr(ctx, x - 10, y - 10, w + 20, h + 20, 8);
  ctx.fill();
  // night sea
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#0d1b3d');
  sky.addColorStop(0.6, '#16305e');
  sky.addColorStop(1, '#0a2036');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // stars
  ctx.fillStyle = '#ffe9b0';
  const stars = [[22, 26], [70, 14], [120, 40], [150, 18], [44, 66], [96, 84], [138, 70]];
  for (const [sx, sy] of stars) {
    ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 1.4 + sx);
    ctx.fillRect(x + sx, y + sy, 3, 3);
  }
  ctx.globalAlpha = 1;
  // moon + reflection
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath(); ctx.arc(x + w - 42, y + 44, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9cba6';
  ctx.beginPath(); ctx.arc(x + w - 50, y + 38, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(244,234,208,0.35)';
  ctx.fillRect(x + w - 56, y + h - 58, 28, 58);
  // sea
  ctx.fillStyle = '#0d2f4d';
  ctx.fillRect(x, y + h - 46, w, 46);
  ctx.strokeStyle = 'rgba(150,200,255,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    const yy = y + h - 34 + i * 12;
    ctx.moveTo(x + 14, yy);
    ctx.quadraticCurveTo(x + w / 2, yy + 4 * Math.sin(t + i), x + w - 14, yy);
    ctx.stroke();
  }
  // the ferry's light, bobbing far out
  const ferryX = x + 30 + 12 * Math.sin(t * 0.5);
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.arc(ferryX, y + h - 30, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,215,106,0.25)';
  ctx.beginPath(); ctx.arc(ferryX, y + h - 30, 10, 0, Math.PI * 2); ctx.fill();
  // muntins
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(x + w / 2 - 3, y, 6, h);
  ctx.fillRect(x, y + h / 2 - 3, w, 6);
}

function drawClock(ctx, state, t) {
  const x = 996, y = 176, w = 128, h = 448;
  const wound = flag(state, 'clockWound');
  ctx.fillStyle = '#4a2f1c';
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.fillStyle = '#6b4527';
  rr(ctx, x + 8, y + 8, w - 16, h - 16, 8);
  ctx.fill();
  // face
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 92, 46, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + w / 2, y + 92, 46, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillStyle = '#3a2a1c';
    ctx.beginPath();
    ctx.arc(x + w / 2 + Math.sin(a) * 38, y + 92 - Math.cos(a) * 38, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // hands: stopped at 11:55, or running once wound
  const mins = wound ? (55 + t * 0.6) % 60 : 55;
  const hrs = wound ? (11 + (55 + t * 0.6) / 60) % 12 : 11 + 55 / 60;
  const ma = (mins / 60) * Math.PI * 2;
  const ha = (hrs / 12) * Math.PI * 2;
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 92);
  ctx.lineTo(x + w / 2 + Math.sin(ma) * 36, y + 92 - Math.cos(ma) * 36); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 92);
  ctx.lineTo(x + w / 2 + Math.sin(ha) * 24, y + 92 - Math.cos(ha) * 24); ctx.stroke();
  // pendulum
  ctx.strokeStyle = '#c9a35a';
  ctx.lineWidth = 3;
  const swing = wound ? Math.sin(t * 2.2) * 0.35 : 0;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 150);
  ctx.lineTo(x + w / 2 + Math.sin(swing) * 70, y + 330);
  ctx.stroke();
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.arc(x + w / 2 + Math.sin(swing) * 70, y + 330, 16, 0, Math.PI * 2);
  ctx.fill();
  // glass door shine
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.fillRect(x + 14, y + 150, 30, 220);
}

function drawDesk(ctx, state) {
  const open = flag(state, 'drawerOpen');
  // desk top + legs
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(540, 452, 260, 18);
  ctx.fillStyle = '#5f3d22';
  ctx.fillRect(552, 470, 16, 150);
  ctx.fillRect(772, 470, 16, 150);
  // drawer front
  ctx.fillStyle = open ? '#8a5f36' : '#6b4527';
  rr(ctx, 560, 470, 200, 86, 6);
  ctx.fill();
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 2;
  rr(ctx, 560, 470, 200, 86, 6);
  ctx.stroke();
  if (open) {
    ctx.fillStyle = '#2c1c10';
    ctx.fillRect(566, 476, 188, 40);
    ctx.fillStyle = '#e8c96a';
    ctx.beginPath(); ctx.arc(660, 494, 6, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#e8c96a';
    ctx.beginPath(); ctx.arc(660, 513, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2a1c';
    ctx.beginPath(); ctx.arc(660, 513, 3, 0, Math.PI * 2); ctx.fill();
  }
  // papers, inkwell, candle on top
  ctx.fillStyle = '#f4ead0';
  ctx.save(); ctx.translate(600, 442); ctx.rotate(-0.06); ctx.fillRect(-32, -10, 64, 20); ctx.restore();
  ctx.save(); ctx.translate(640, 444); ctx.rotate(0.1); ctx.fillRect(-28, -9, 56, 18); ctx.restore();
  ctx.strokeStyle = '#7a6a55';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(576, 438); ctx.lineTo(620, 436); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(578, 444); ctx.lineTo(618, 442); ctx.stroke();
  ctx.fillStyle = '#2c3a5e';
  ctx.beginPath(); ctx.arc(700, 444, 9, 0, Math.PI * 2); ctx.fill();
  // candle
  ctx.fillStyle = '#f4ead0';
  ctx.fillRect(742, 424, 10, 28);
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath(); ctx.ellipse(747, 418, 4, 7, 0, 0, Math.PI * 2); ctx.fill();
}

function drawShelf(ctx, state, t) {
  // shelf board + brackets
  ctx.fillStyle = '#5f3d22';
  ctx.fillRect(400, 300, 220, 12);
  ctx.fillRect(412, 312, 10, 18);
  ctx.fillRect(598, 312, 10, 18);
  // jars
  ctx.fillStyle = '#7fb069';
  rr(ctx, 500, 262, 30, 38, 6); ctx.fill();
  ctx.fillStyle = '#c96f3f';
  rr(ctx, 540, 258, 30, 42, 6); ctx.fill();
  ctx.fillStyle = '#5a7ec9';
  rr(ctx, 580, 264, 28, 36, 6); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(504, 266, 6, 26);
  // the brass key on its hook (only until taken)
  if (!hasItem(state, 'brassKey') && !flag(state, 'drawerOpen')) {
    const bob = Math.sin(t * 1.2) * 1.5;
    ctx.strokeStyle = '#e8c96a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(452, 268 + bob, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(452, 277 + bob); ctx.lineTo(452, 292 + bob); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(452, 286 + bob); ctx.lineTo(444, 286 + bob); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(452, 292 + bob); ctx.lineTo(444, 292 + bob); ctx.stroke();
  }
  // top shelf: the wick's home before the clock is wound
  ctx.fillStyle = '#5f3d22';
  ctx.fillRect(400, 168, 220, 12);
  if (!flag(state, 'wickDropped')) {
    ctx.fillStyle = '#f4ead0';
    ctx.fillRect(520, 146, 44, 22);
    ctx.strokeStyle = '#c9b48a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(524, 152); ctx.lineTo(560, 152); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(524, 160); ctx.lineTo(560, 160); ctx.stroke();
  }
}

function drawCat(ctx, state, t) {
  const x = 896, y = 620;
  // cushion
  ctx.fillStyle = '#a34d5e';
  ctx.beginPath(); ctx.ellipse(x, y + 22, 78, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c96f7d';
  ctx.beginPath(); ctx.ellipse(x, y + 16, 66, 16, 0, 0, Math.PI * 2); ctx.fill();
  // curled body
  ctx.fillStyle = '#3d3a4a';
  ctx.beginPath(); ctx.ellipse(x, y, 52, 30, 0, 0, Math.PI * 2); ctx.fill();
  // head
  ctx.beginPath(); ctx.arc(x + 42, y - 18, 22, 0, Math.PI * 2); ctx.fill();
  // ears
  ctx.beginPath(); ctx.moveTo(x + 26, y - 32); ctx.lineTo(x + 30, y - 52); ctx.lineTo(x + 40, y - 34); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 46, y - 36); ctx.lineTo(x + 54, y - 52); ctx.lineTo(x + 60, y - 32); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8a0ae';
  ctx.beginPath(); ctx.moveTo(x + 30, y - 36); ctx.lineTo(x + 32, y - 46); ctx.lineTo(x + 38, y - 36); ctx.closePath(); ctx.fill();
  // tail, curled round
  ctx.strokeStyle = '#3d3a4a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 30, y + 8, 26, Math.PI * 0.9, Math.PI * 1.9 + 0.3 * Math.sin(t * 0.8));
  ctx.stroke();
  // eye: blinks shut now and then
  const blink = (t % 4) < 0.15;
  if (blink) {
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 36, y - 20); ctx.lineTo(x + 48, y - 20); ctx.stroke();
  } else {
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.ellipse(x + 42, y - 20, 5, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.ellipse(x + 42, y - 20, 2, 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  // nose + whiskers
  ctx.fillStyle = '#e8a0ae';
  ctx.beginPath(); ctx.moveTo(x + 60, y - 12); ctx.lineTo(x + 66, y - 12); ctx.lineTo(x + 63, y - 8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(230,230,240,0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x + 58, y - 10); ctx.lineTo(x + 74, y - 16); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 58, y - 8); ctx.lineTo(x + 74, y - 6); ctx.stroke();
}

function drawOilCan(ctx, state, t) {
  if (hasItem(state, 'oilCan')) return;
  const x = 288, y = 596;
  ctx.fillStyle = '#4a5a6a';
  rr(ctx, x - 26, y - 26, 52, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#6a7a8a';
  ctx.fillRect(x - 26, y - 30, 52, 8);
  ctx.strokeStyle = '#4a5a6a';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 22, y - 18); ctx.lineTo(x + 38, y - 34); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y - 32, 10, Math.PI, 0); ctx.stroke();
  const glint = 0.5 + 0.5 * Math.sin(t * 2);
  ctx.fillStyle = `rgba(255,215,106,${0.35 + 0.35 * glint})`;
  ctx.beginPath(); ctx.arc(x + 38, y - 34, 3, 0, Math.PI * 2); ctx.fill();
}

function drawWickOnFloor(ctx, state, t) {
  if (!flag(state, 'wickDropped') || hasItem(state, 'wick')) return;
  const x = 742, y = 640;
  const glow = 0.5 + 0.5 * Math.sin(t * 2.4);
  ctx.fillStyle = `rgba(255,215,106,${0.25 + 0.25 * glow})`;
  ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f4ead0';
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.3);
  rr(ctx, -28, -8, 56, 16, 7);
  ctx.fill();
  ctx.strokeStyle = '#c9b48a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-22, -2); ctx.lineTo(22, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-22, 4); ctx.lineTo(22, 4); ctx.stroke();
  ctx.restore();
}

function drawDoor(ctx, state) {
  const x = 1148, y = 258, w = 112, h = 390;
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 70);
  ctx.quadraticCurveTo(x + w / 2, y - 40, x + w, y + 70);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b4527';
  ctx.beginPath();
  ctx.moveTo(x + 8, y + h);
  ctx.lineTo(x + 8, y + 74);
  ctx.quadraticCurveTo(x + w / 2, y - 26, x + w - 8, y + 74);
  ctx.lineTo(x + w - 8, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 10); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  for (let yy = y + 120; yy < y + h - 20; yy += 90) {
    ctx.beginPath(); ctx.moveTo(x + 10, yy); ctx.lineTo(x + w - 10, yy); ctx.stroke();
  }
  // handle + lock
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath(); ctx.arc(x + w - 26, y + 230, 8, 0, Math.PI * 2); ctx.fill();
  if (!flag(state, 'doorUnlocked')) {
    ctx.fillStyle = '#c9a35a';
    ctx.fillRect(x + w - 34, y + 252, 16, 20);
    ctx.beginPath(); ctx.arc(x + w - 26, y + 252, 9, Math.PI, 0); ctx.stroke();
  }
}

function drawRug(ctx) {
  ctx.fillStyle = '#7d3b4a';
  ctx.beginPath(); ctx.ellipse(660, 690, 260, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a34d5e';
  ctx.beginPath(); ctx.ellipse(660, 690, 220, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8c96a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(660, 690, 180, 20, 0, 0, Math.PI * 2); ctx.stroke();
}

// -- lantern room -----------------------------------------------------------

function drawLanternRoom(ctx, state, t) {
  ctx.fillStyle = '#2c2f3d';
  ctx.fillRect(0, 0, STAGE_W, FLOOR_Y);
  ctx.fillStyle = '#23262f';
  for (let y = 56; y < FLOOR_Y; y += 72) ctx.fillRect(0, y, STAGE_W, 3);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  for (let i = 0; i < 10; i++) ctx.fillRect(((i * 211) % STAGE_W), 0, 2, FLOOR_Y);
  floorboards(ctx);
  moonWindow(ctx, 86, 84, 220, 240, t);

  const lit = flag(state, 'lanternLit');
  // warm glow when lit
  if (lit) {
    const g = ctx.createRadialGradient(642, 360, 40, 642, 360, 560);
    g.addColorStop(0, 'rgba(255,200,90,0.5)');
    g.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  }

  // the great lantern
  const lx = 520, ly = 176, lw = 244, lh = 388;
  ctx.fillStyle = '#3d3a2a';
  ctx.fillRect(lx + 60, ly + lh - 8, lw - 120, 26); // base plinth
  ctx.fillStyle = '#8a6f3a';
  ctx.fillRect(lx + 92, ly - 26, lw - 184, 30); // cap
  ctx.beginPath(); ctx.moveTo(lx + 92, ly - 26); ctx.lineTo(lx + lw / 2, ly - 64); ctx.lineTo(lx + lw - 92, ly - 26); ctx.closePath(); ctx.fill();
  // glass
  const glass = ctx.createLinearGradient(lx, ly, lx + lw, ly);
  if (lit) {
    glass.addColorStop(0, '#ffe9a8');
    glass.addColorStop(0.5, '#fff6d8');
    glass.addColorStop(1, '#ffd76a');
  } else {
    glass.addColorStop(0, '#3a4a5e');
    glass.addColorStop(0.5, '#4a5a70');
    glass.addColorStop(1, '#2c3648');
  }
  ctx.fillStyle = glass;
  ctx.fillRect(lx + 18, ly + 6, lw - 36, lh - 40);
  // brass ribs
  ctx.fillStyle = '#8a6f3a';
  for (let i = 0; i <= 4; i++) ctx.fillRect(lx + 18 + i * ((lw - 36) / 4) - 4, ly + 6, 8, lh - 40);
  ctx.fillRect(lx + 18, ly + 6, lw - 36, 8);
  ctx.fillRect(lx + 18, ly + lh - 48, lw - 36, 8);
  // wick flame
  if (lit) {
    const flick = Math.sin(t * 9) * 3;
    ctx.fillStyle = '#ff9a3d';
    ctx.beginPath(); ctx.ellipse(lx + lw / 2, ly + 190 + flick, 16, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.ellipse(lx + lw / 2, ly + 196 + flick, 8, 20, 0, 0, Math.PI * 2); ctx.fill();
  } else if (flag(state, 'wickInstalled')) {
    ctx.fillStyle = '#f4ead0';
    ctx.fillRect(lx + lw / 2 - 3, ly + 200, 6, 26);
  }
  // oil level line inside the glass base
  if (flag(state, 'oilFilled')) {
    ctx.fillStyle = 'rgba(120,70,20,0.55)';
    ctx.fillRect(lx + 22, ly + lh - 78, lw - 44, 30);
  }

  // reservoir drum
  ctx.fillStyle = '#4a5a6a';
  rr(ctx, 828, 476, 124, 148, 10);
  ctx.fill();
  ctx.fillStyle = '#6a7a8a';
  ctx.fillRect(828, 476, 124, 14);
  ctx.fillStyle = '#2c3648';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OIL', 890, 540);
  if (flag(state, 'oilFilled')) {
    ctx.fillStyle = 'rgba(255,215,106,0.9)';
    ctx.fillText('FULL', 890, 566);
  } else {
    ctx.fillStyle = 'rgba(220,230,240,0.6)';
    ctx.fillText('EMPTY', 890, 566);
  }

  // flint striker wheel
  ctx.fillStyle = '#8a6f3a';
  ctx.beginPath(); ctx.arc(734, 588, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a4a22';
  ctx.beginPath(); ctx.arc(734, 588, 20, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8c96a';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + (lit ? t * 0.2 : 0);
    ctx.beginPath();
    ctx.moveTo(734 + Math.cos(a) * 8, 588 + Math.sin(a) * 8);
    ctx.lineTo(734 + Math.cos(a) * 26, 588 + Math.sin(a) * 26);
    ctx.stroke();
  }

  // stairs down (left of door arch, reuse arch shape)
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.moveTo(1108, 644);
  ctx.lineTo(1108, 370);
  ctx.quadraticCurveTo(1166, 300, 1224, 370);
  ctx.lineTo(1224, 644);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.moveTo(1120, 644);
  ctx.lineTo(1120, 378);
  ctx.quadraticCurveTo(1166, 318, 1212, 378);
  ctx.lineTo(1212, 644);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a6f3a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const yy = 620 - i * 52;
    ctx.beginPath(); ctx.moveTo(1124, yy); ctx.lineTo(1208, yy); ctx.stroke();
  }
  drawRug(ctx);
}

// -- Pip, the apprentice ----------------------------------------------------

export function drawPip(ctx, state, t) {
  const p = state.pip;
  const x = p.x;
  const bobY = p.walking ? Math.abs(Math.sin(t * 10)) * -4 : Math.sin(t * 1.6) * 1.5;
  const y = FLOOR_Y + bobY;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(p.facing, 1);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 2 - bobY, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
  // cloak
  ctx.fillStyle = '#2c4a6e';
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.quadraticCurveTo(20, -70, 22, -30);
  ctx.lineTo(26, 0);
  ctx.lineTo(-26, 0);
  ctx.lineTo(-22, -30);
  ctx.quadraticCurveTo(-20, -70, 0, -78);
  ctx.closePath();
  ctx.fill();
  // cloak trim
  ctx.strokeStyle = '#e8c96a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-22, -6); ctx.lineTo(22, -6); ctx.stroke();
  // hood + face
  ctx.fillStyle = '#2c4a6e';
  ctx.beginPath(); ctx.arc(0, -72, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f4c9a0';
  ctx.beginPath(); ctx.arc(4, -70, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(8, -72, 2, 0, Math.PI * 2); ctx.fill();
  // little hand lantern, swinging as Pip walks
  const swing = p.walking ? Math.sin(t * 10) * 0.5 : Math.sin(t * 1.6) * 0.12;
  ctx.save();
  ctx.translate(16, -34);
  ctx.rotate(swing);
  ctx.strokeStyle = '#8a6f3a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(8, 8, 3, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = 'rgba(255,200,90,0.9)';
  ctx.beginPath(); ctx.arc(8, 14, 6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6f3a';
  ctx.beginPath(); ctx.moveTo(2, 14); ctx.lineTo(14, 14); ctx.stroke();
  ctx.restore();
  // boots
  ctx.fillStyle = '#3a2a1c';
  const step = p.walking ? Math.sin(t * 10) * 6 : 0;
  ctx.fillRect(-16 + step, -4, 12, 6);
  ctx.fillRect(4 - step, -4, 12, 6);
  ctx.restore();
}

// -- hotspot glints + labels -------------------------------------------------

function drawHotspots(ctx, state, t) {
  const hover = state.hover;
  for (const h of visibleHotspots(state)) {
    const [hx, hy, hw, hh] = h.rect;
    const cx = hx + hw / 2;
    const cy = hy + hh / 2;
    const pulse = 0.45 + 0.35 * Math.sin(t * 2.2 + cx * 0.01);
    const isHover = hover === h.id;
    ctx.strokeStyle = isHover
      ? 'rgba(255,215,106,0.95)'
      : `rgba(255,215,106,${pulse * 0.7})`;
    ctx.lineWidth = isHover ? 3 : 2;
    ctx.setLineDash(isHover ? [] : [6, 6]);
    rr(ctx, hx - 4, hy - 4, hw + 8, hh + 8, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    // sparkle marker
    const s = 5 + (isHover ? 2 : 0);
    ctx.fillStyle = isHover ? '#ffd76a' : `rgba(255,215,106,${pulse})`;
    ctx.save();
    ctx.translate(cx, hy - 14);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-s / 2, -s / 2, s, s);
    ctx.restore();
    if (isHover) {
      const label = `${h.verb === 'examine' ? 'Look at' : h.verb === 'take' ? 'Take' : h.verb === 'talk' ? 'Talk to' : h.verb === 'light' ? 'Light' : h.verb === 'enter' ? 'Go to' : h.verb} ${h.label}`;
      ctx.font = '600 15px Georgia, serif';
      const w = ctx.measureText(label).width + 20;
      const lx = Math.max(8, Math.min(STAGE_W - w - 8, cx - w / 2));
      const ly = hy + hh + 12;
      ctx.fillStyle = 'rgba(10,14,28,0.88)';
      rr(ctx, lx, ly, w, 26, 7);
      ctx.fill();
      ctx.strokeStyle = '#e8c96a';
      ctx.lineWidth = 1;
      rr(ctx, lx, ly, w, 26, 7);
      ctx.stroke();
      ctx.fillStyle = '#ffe9b0';
      ctx.textAlign = 'center';
      ctx.fillText(label, lx + w / 2, ly + 18);
    }
  }
}

// -- scene entry points ------------------------------------------------------

function drawWorkshop(ctx, state, t) {
  plankWall(ctx, '#7a5230', '#5f3d22');
  // hanging lamp
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(330, 0); ctx.lineTo(330, 66); ctx.stroke();
  const glow = ctx.createRadialGradient(330, 92, 4, 330, 92, 90);
  glow.addColorStop(0, 'rgba(255,200,90,0.4)');
  glow.addColorStop(1, 'rgba(255,200,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(230, 0, 200, 200);
  ctx.fillStyle = '#8a6f3a';
  ctx.beginPath(); ctx.moveTo(318, 66); ctx.lineTo(342, 66); ctx.lineTo(336, 104); ctx.lineTo(324, 104); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(330, 92, 8, 0, Math.PI * 2); ctx.fill();

  moonWindow(ctx, 88, 92, 176, 208, t);
  drawShelf(ctx, state, t);
  drawClock(ctx, state, t);
  drawDesk(ctx, state);
  drawDoor(ctx, state);
  floorboards(ctx);
  drawRug(ctx);
  drawCat(ctx, state, t);
  drawOilCan(ctx, state, t);
  drawWickOnFloor(ctx, state, t);
  // cobweb in the corner, for charm
  ctx.strokeStyle = 'rgba(230,230,240,0.35)';
  ctx.lineWidth = 1;
  for (let i = 1; i <= 4; i++) {
    ctx.beginPath(); ctx.arc(0, 0, i * 18, 0, Math.PI / 2); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 72); ctx.lineTo(72, 0); ctx.stroke();
}

// -- the lit beam, drawn over everything -------------------------------------

function drawBeam(ctx, t) {
  const sweep = Math.sin(t * 0.35) * 0.5;
  ctx.save();
  ctx.translate(642, 360);
  ctx.rotate(-0.5 + sweep * 0.35);
  const beam = ctx.createLinearGradient(0, 0, 900, 0);
  beam.addColorStop(0, 'rgba(255,230,150,0.55)');
  beam.addColorStop(1, 'rgba(255,230,150,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(900, -150);
  ctx.lineTo(900, 150);
  ctx.lineTo(0, 26);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function render(ctx, state, t) {
  ctx.clearRect(0, 0, STAGE_W, STAGE_H);
  if (state.scene === 'lantern') drawLanternRoom(ctx, state, t);
  else drawWorkshop(ctx, state, t);
  drawPip(ctx, state, t);
  if (state.screen === 'playing') drawHotspots(ctx, state, t);
  if (flag(state, 'lanternLit') && state.scene === 'lantern') drawBeam(ctx, t);
}
