// Interface drawn on the same canvas: quest tracker, compass,
// minimap, the full vale map with the plotted route, dialogue and
// the title card. Keeping it in canvas means screenshots show the
// whole game exactly as a player sees it.

import { WORLD_W, WORLD_H, LANDMARKS, ROADS, WATERS } from './world.js';

function panel(ctx, x, y, w, h, alpha = 0.78) {
  ctx.fillStyle = `rgba(34,30,24,${alpha})`;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(246,196,83,0.55)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function wrap(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineH;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

export function drawHud(ctx, state) {
  const { quest, questIndex, shards, riding, clock, placeName, message, stamina } = state;
  // Title + place, top left.
  panel(ctx, 18, 16, 330, 74);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f6c453';
  ctx.font = '700 25px Georgia, serif';
  ctx.fillText('Sablemere Crossing', 34, 48);
  ctx.fillStyle = '#fdf3d8';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(placeName + '  ·  ' + clock, 34, 74);
  // Quest tracker under it.
  panel(ctx, 18, 102, 330, 108);
  ctx.fillStyle = '#f6c453';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('TASK ' + Math.min(questIndex + 1, 8) + ' OF 8', 34, 126);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText(quest ? quest.title : 'The vale is lit', 34, 150);
  ctx.fillStyle = '#e8dfc8';
  ctx.font = '14.5px Georgia, serif';
  wrap(ctx, quest ? quest.text : 'Free roam: gather the last starshards.', 34, 174, 298, 19);
  // Shards + stamina, bottom left.
  panel(ctx, 18, 636, 250, 64);
  ctx.fillStyle = '#ffe27a';
  ctx.font = '700 19px Georgia, serif';
  ctx.fillText('★ ' + shards + ' / 12 starshards', 34, 664);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.roundRect(34, 676, 210, 9, 5);
  ctx.fill();
  ctx.fillStyle = '#7fd47f';
  ctx.beginPath();
  ctx.roundRect(34, 676, 210 * Math.max(0, Math.min(1, stamina)), 9, 5);
  ctx.fill();
  // Controls, bottom centre.
  panel(ctx, 392, 664, 496, 40, 0.62);
  ctx.fillStyle = '#fdf3d8';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(riding
    ? 'W A S D drive · Shift sail-wind boost · E step off · M map'
    : 'W A S D walk · Shift sprint · E talk / use · M map · mouse aim', 640, 689);
  ctx.textAlign = 'left';
  if (message) {
    ctx.font = 'italic 600 19px Georgia, serif';
    const w = Math.min(860, ctx.measureText(message).width + 56);
    panel(ctx, 640 - w / 2, 556, w, 46, 0.85);
    ctx.fillStyle = '#fdf3d8';
    ctx.textAlign = 'center';
    ctx.fillText(message, 640, 586);
    ctx.textAlign = 'left';
  }
}

export function drawCompass(ctx, player, target) {
  const cx = 640, cy = 44;
  panel(ctx, cx - 190, 16, 380, 42, 0.62);
  ctx.fillStyle = '#fdf3d8';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  dirs.forEach((d, i) => ctx.fillText(d, cx - 154 + i * 44, cy + 5));
  if (target) {
    const ang = Math.atan2(target.x - player.x, -(target.y - player.y));
    let rel = ang;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    const px = cx + (rel / Math.PI) * 168;
    ctx.fillStyle = '#f6c453';
    ctx.beginPath();
    ctx.moveTo(px, cy + 12);
    ctx.lineTo(px - 8, cy - 4);
    ctx.lineTo(px + 8, cy - 4);
    ctx.closePath();
    ctx.fill();
    const dist = Math.round(Math.hypot(target.x - player.x, target.y - player.y) / 10);
    ctx.fillStyle = '#ffe27a';
    ctx.font = '700 13px Georgia, serif';
    ctx.fillText(dist + ' paces', px, cy - 12);
  }
  ctx.textAlign = 'left';
}

function drawMapBase(ctx, x, y, w, h) {
  const sx = w / WORLD_W, sy = h / WORLD_H;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = '#8fbf6f';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#e9eef2';
  ctx.fillRect(x, y, w, 780 * sy);
  ctx.fillStyle = '#5d8a5a';
  ctx.fillRect(x, y + 300 * sy, 1500 * sx, 1600 * sy);
  ctx.fillStyle = '#e6c98a';
  ctx.fillRect(x + 3450 * sx, y + 2350 * sy, w - 3450 * sx, h - 2350 * sy);
  ctx.fillStyle = '#a8b877';
  ctx.fillRect(x + 3300 * sx, y, w - 3300 * sx, 1700 * sy);
  ctx.fillStyle = '#3f9dbd';
  for (const water of WATERS) {
    ctx.beginPath();
    ctx.ellipse(x + water.x * sx, y + water.y * sy, water.rx * sx, water.ry * sy, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#e8d7ae';
  ctx.lineWidth = Math.max(2, w / 220);
  ctx.lineCap = 'round';
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([rx, ry], i) => {
      if (i === 0) ctx.moveTo(x + rx * sx, y + ry * sy);
      else ctx.lineTo(x + rx * sx, y + ry * sy);
    });
    ctx.stroke();
  }
  ctx.restore();
  return { sx, sy };
}

export function drawMinimap(ctx, player, target) {
  const x = 1032, y = 16, w = 230, h = 172;
  panel(ctx, x - 8, y - 8, w + 16, h + 16, 0.85);
  const { sx, sy } = drawMapBase(ctx, x, y, w, h);
  for (const lm of LANDMARKS) {
    ctx.fillStyle = '#fdf3d8';
    ctx.beginPath();
    ctx.arc(x + lm.x * sx, y + lm.y * sy, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (target) {
    ctx.fillStyle = '#f6c453';
    ctx.beginPath();
    ctx.arc(x + target.x * sx, y + target.y * sy, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a4d12';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.fillStyle = '#c94f6d';
  ctx.beginPath();
  ctx.arc(x + player.x * sx, y + player.y * sy, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function drawFullMap(ctx, player, target, quest, discovered) {
  ctx.fillStyle = 'rgba(24,20,16,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  const x = 190, y = 66, w = 900, h = 560;
  panel(ctx, x - 18, y - 46, w + 36, h + 96, 0.95);
  ctx.fillStyle = '#f6c453';
  ctx.font = '700 27px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Map of the Sablemere Vale', 640, y - 14);
  const { sx, sy } = drawMapBase(ctx, x, y, w, h);
  // Plotted route to the current task.
  if (target) {
    ctx.strokeStyle = '#c94f6d';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(x + player.x * sx, y + player.y * sy);
    ctx.quadraticCurveTo(
      x + (player.x + target.x) / 2 * sx,
      y + (player.y + target.y) / 2 * sy - 46,
      x + target.x * sx, y + target.y * sy);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const lm of LANDMARKS) {
    const lx = x + lm.x * sx, ly = y + lm.y * sy;
    ctx.fillStyle = discovered.has(lm.id) ? '#fdf3d8' : 'rgba(253,243,216,0.55)';
    ctx.beginPath();
    ctx.arc(lx, ly, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5a4632';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#2c2620';
    ctx.font = '700 15.5px Georgia, serif';
    ctx.fillText(lm.name, lx, ly - 12);
  }
  if (target) {
    ctx.fillStyle = '#f6c453';
    ctx.beginPath();
    ctx.arc(x + target.x * sx, y + target.y * sy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a4d12';
    ctx.font = '700 15px Georgia, serif';
    ctx.fillText('★', x + target.x * sx, y + target.y * sy + 5);
  }
  ctx.fillStyle = '#c94f6d';
  ctx.beginPath();
  ctx.arc(x + player.x * sx, y + player.y * sy, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#fdf3d8';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(quest
    ? 'Route plotted to ' + quest.title + ' — press M to fold the map'
    : 'The vale is lit — press M to fold the map', 640, y + h + 34);
  ctx.textAlign = 'left';
}

export function drawDialogue(ctx, npc, line) {
  panel(ctx, 290, 520, 700, 104, 0.9);
  ctx.fillStyle = '#f6c453';
  ctx.font = '700 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(npc.name + ' · ' + npc.role, 322, 554);
  ctx.fillStyle = '#fdf3d8';
  ctx.font = '18px Georgia, serif';
  wrap(ctx, '"' + line + '"', 322, 584, 640, 24);
}
