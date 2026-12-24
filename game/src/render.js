// Canvas renderer: soft-shaded terrain, roads, water, props, the
// landmark buildings, the traveller and the sail-cart. Drawn in
// painter order by world y so the vale feels layered, not flat.

import { WORLD_W, WORLD_H, LANDMARKS, ROADS, WATERS, biomeAt } from './world.js';

const BIOME_FILL = {
  snow: '#e9eef2', pine: '#5d8a5a', meadow: '#8fbf6f',
  dunes: '#e6c98a', highland: '#a8b877',
};

function hash2(x, y) {
  let h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return h - Math.floor(h);
}

export function drawTerrain(ctx, cam, view) {
  const tile = 120;
  const x0 = Math.max(0, Math.floor(cam.x / tile) * tile);
  const y0 = Math.max(0, Math.floor(cam.y / tile) * tile);
  for (let y = y0; y < cam.y + view.h + tile && y < WORLD_H; y += tile) {
    for (let x = x0; x < cam.x + view.w + tile && x < WORLD_W; x += tile) {
      const b = biomeAt(x + tile / 2, y + tile / 2);
      ctx.fillStyle = BIOME_FILL[b];
      ctx.fillRect(x - cam.x, y - cam.y, tile + 1, tile + 1);
      const n = hash2(x / tile, y / tile);
      ctx.fillStyle = n > 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(30,60,30,0.07)';
      ctx.beginPath();
      ctx.ellipse(x - cam.x + tile * (0.25 + n * 0.5), y - cam.y + tile * 0.55,
        tile * 0.42, tile * 0.26, n * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Beyond the vale: deep water frame.
  ctx.fillStyle = '#2e6f8e';
  if (cam.x < 0) ctx.fillRect(0, 0, -cam.x, view.h);
  if (cam.y < 0) ctx.fillRect(0, 0, view.w, -cam.y);
  if (cam.x + view.w > WORLD_W) ctx.fillRect(WORLD_W - cam.x, 0, view.w, view.h);
  if (cam.y + view.h > WORLD_H) ctx.fillRect(0, WORLD_H - cam.y, view.w, view.h);
}

export function drawWaters(ctx, cam, time) {
  for (const w of WATERS) {
    const x = w.x - cam.x, y = w.y - cam.y;
    const grad = ctx.createRadialGradient(x, y, 40, x, y, w.rx);
    grad.addColorStop(0, '#7fd4e8');
    grad.addColorStop(0.75, '#3f9dbd');
    grad.addColorStop(1, '#2e7fa3');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(x, y, w.rx, w.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,248,220,0.85)';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 7; i++) {
      const a = hash2(i, w.x) * Math.PI * 2;
      const r = 0.25 + hash2(w.y, i) * 0.6;
      const wx = x + Math.cos(a) * w.rx * r + Math.sin(time * 0.001 + i) * 9;
      const wy = y + Math.sin(a) * w.ry * r;
      ctx.beginPath();
      ctx.moveTo(wx - 26, wy);
      ctx.quadraticCurveTo(wx, wy - 7, wx + 26, wy);
      ctx.stroke();
    }
  }
}

export function drawRoads(ctx, cam) {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const pass of [[46, '#d9c49a'], [34, '#e8d7ae']]) {
    ctx.strokeStyle = pass[1];
    ctx.lineWidth = pass[0];
    for (const road of ROADS) {
      ctx.beginPath();
      road.forEach(([x, y], i) => {
        if (i === 0) ctx.moveTo(x - cam.x, y - cam.y);
        else ctx.lineTo(x - cam.x, y - cam.y);
      });
      ctx.stroke();
    }
  }
  ctx.strokeStyle = 'rgba(150,115,70,0.55)';
  ctx.lineWidth = 3;
  ctx.setLineDash([16, 20]);
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(x - cam.x, y - cam.y);
      else ctx.lineTo(x - cam.x, y - cam.y);
    });
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

function shadow(ctx, x, y, rx) {
  ctx.fillStyle = 'rgba(20,40,25,0.25)';
  ctx.beginPath();
  ctx.ellipse(x, y, rx, rx * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawProp(ctx, p, cam, time) {
  const x = p.x - cam.x, y = p.y - cam.y, s = p.s;
  if (x < -90 || y < -140 || x > 1370 || y > 860) return;
  ctx.save();
  ctx.translate(x, y);
  if (p.flip) ctx.scale(-1, 1);
  if (p.kind === 'pine' || p.kind === 'pineSnow') {
    shadow(ctx, 0, 4, 26 * s);
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(-4 * s, -16 * s, 8 * s, 18 * s);
    const tiers = [[34, -18], [27, -44], [19, -68]];
    for (const [w, top] of tiers) {
      ctx.fillStyle = p.kind === 'pineSnow' ? '#3f6d5c' : '#2f6b3a';
      ctx.beginPath();
      ctx.moveTo(-w * s, top * s + 26 * s);
      ctx.lineTo(0, top * s - 14 * s);
      ctx.lineTo(w * s, top * s + 26 * s);
      ctx.closePath();
      ctx.fill();
      if (p.kind === 'pineSnow') {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.moveTo(-w * 0.55 * s, top * s + 12 * s);
        ctx.lineTo(0, top * s - 14 * s);
        ctx.lineTo(w * 0.55 * s, top * s + 12 * s);
        ctx.closePath();
        ctx.fill();
      }
    }
  } else if (p.kind === 'oak') {
    shadow(ctx, 0, 5, 34 * s);
    ctx.fillStyle = '#7a5233';
    ctx.fillRect(-5 * s, -30 * s, 10 * s, 32 * s);
    for (const [dx, dy, r, c] of [[0, -62, 40, '#4d8f43'], [-30, -44, 27, '#5da34e'], [30, -46, 28, '#43853c']]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(dx * s, dy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e2725b';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc((hash2(p.x, i) - 0.5) * 62 * s, (-70 + hash2(i, p.y) * 42) * s, 3.4 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (p.kind === 'rock' || p.kind === 'standingStone') {
    shadow(ctx, 0, 3, 20 * s);
    ctx.fillStyle = p.kind === 'standingStone' ? '#9aa3a8' : '#8d9299';
    ctx.beginPath();
    if (p.kind === 'standingStone') {
      ctx.moveTo(-11 * s, 0); ctx.lineTo(-8 * s, -58 * s);
      ctx.lineTo(9 * s, -64 * s); ctx.lineTo(12 * s, 0);
    } else {
      ctx.moveTo(-20 * s, 0); ctx.lineTo(-12 * s, -20 * s);
      ctx.lineTo(6 * s, -27 * s); ctx.lineTo(20 * s, -8 * s); ctx.lineTo(18 * s, 0);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.ellipse(-5 * s, -16 * s, 8 * s, 5 * s, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === 'cactus') {
    shadow(ctx, 0, 3, 16 * s);
    ctx.fillStyle = '#4e9a51';
    ctx.beginPath();
    ctx.roundRect(-8 * s, -56 * s, 16 * s, 56 * s, 8 * s);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(8 * s, -40 * s, 9 * s, 24 * s, 5 * s);
    ctx.fill();
    ctx.fillStyle = '#f2a7c3';
    ctx.beginPath();
    ctx.arc(0, -58 * s, 5 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === 'flower' || p.kind === 'mushroom' || p.kind === 'icebell' || p.kind === 'bush' || p.kind === 'bone') {
    if (p.kind === 'bush') {
      ctx.fillStyle = '#55884a';
      ctx.beginPath();
      ctx.arc(0, -12 * s, 17 * s, 0, Math.PI * 2);
      ctx.arc(14 * s, -8 * s, 12 * s, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'bone') {
      ctx.strokeStyle = '#f4ecd8';
      ctx.lineWidth = 5 * s;
      ctx.beginPath();
      ctx.arc(0, 0, 22 * s, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
    } else {
      const cols = p.kind === 'icebell' ? ['#bfe6f5', '#e8f7ff']
        : p.kind === 'mushroom' ? ['#d95f4b', '#f2e3c9']
        : ['#f6c453', '#ef7aa0', '#ffffff', '#b388eb'];
      for (let i = 0; i < 6; i++) {
        const dx = (hash2(p.x + i, p.y) - 0.5) * 44 * s;
        const dy = (hash2(p.y, p.x + i) - 0.5) * 18 * s;
        ctx.strokeStyle = '#4d7c43';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx, dy - 9 * s); ctx.stroke();
        ctx.fillStyle = cols[i % cols.length];
        ctx.beginPath();
        ctx.arc(dx, dy - 12 * s, 4.6 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

export function drawHouse(ctx, h, cam) {
  const x = h.x - cam.x, y = h.y - cam.y;
  if (x < -120 || y < -140 || x > 1400 || y > 880) return;
  shadow(ctx, x, y + 4, h.w * 0.62);
  ctx.fillStyle = ['#f3e5cf', '#eed9c4', '#e8e0d0'][Math.floor(h.hue * 3) % 3];
  ctx.fillRect(x - h.w / 2, y - h.h, h.w, h.h);
  ctx.fillStyle = ['#b6543f', '#96503e', '#c96f4a'][Math.floor(h.hue * 7) % 3];
  ctx.beginPath();
  ctx.moveTo(x - h.w / 2 - 7, y - h.h);
  ctx.lineTo(x, y - h.h - h.w * 0.42);
  ctx.lineTo(x + h.w / 2 + 7, y - h.h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(x - 7, y - 24, 14, 24);
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(x - h.w / 2 + 8, y - h.h + 12, 11, 11);
  ctx.fillRect(x + h.w / 2 - 19, y - h.h + 12, 11, 11);
}

export function drawLandmark(ctx, lm, cam, time, lit) {
  const x = lm.x - cam.x, y = lm.y - cam.y;
  if (x < -320 || y < -360 || x > 1600 || y > 1080) return;
  ctx.save();
  ctx.translate(x, y);
  if (lm.kind === 'harbor') {
    shadow(ctx, 0, 6, 70);
    ctx.fillStyle = '#e8e0d0';
    ctx.beginPath();
    ctx.moveTo(-26, 0); ctx.lineTo(-17, -150); ctx.lineTo(17, -150); ctx.lineTo(26, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c94f4f';
    ctx.fillRect(-21, -118, 42, 26);
    ctx.fillRect(-24, -66, 48, 26);
    ctx.fillStyle = '#3a3f4a';
    ctx.fillRect(-20, -176, 40, 28);
    const glow = lit ? 0.95 : 0.55 + Math.sin(time * 0.003) * 0.2;
    ctx.fillStyle = `rgba(255,214,110,${glow})`;
    ctx.beginPath(); ctx.arc(0, -162, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255,214,110,${glow * 0.22})`;
    ctx.beginPath(); ctx.arc(0, -162, 46, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6a45';
    ctx.fillRect(-150, 26, 220, 14);
    for (let i = 0; i < 5; i++) ctx.fillRect(-140 + i * 52, 26, 8, 34);
    ctx.fillStyle = '#b6543f';
    ctx.beginPath();
    ctx.moveTo(-120, 58); ctx.lineTo(-40, 58); ctx.lineTo(-56, 82); ctx.lineTo(-104, 82);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6b4a2f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-80, 58); ctx.lineTo(-80, -6); ctx.stroke();
    ctx.fillStyle = '#fdf6e3';
    ctx.beginPath();
    ctx.moveTo(-80, -4); ctx.lineTo(-80, 52); ctx.lineTo(-44, 52);
    ctx.closePath(); ctx.fill();
  } else if (lm.kind === 'town') {
    shadow(ctx, 0, 6, 64);
    ctx.fillStyle = '#e5d3b3';
    ctx.fillRect(-30, -170, 60, 170);
    ctx.fillStyle = '#96503e';
    ctx.beginPath();
    ctx.moveTo(-42, -170); ctx.lineTo(0, -238); ctx.lineTo(42, -170);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fdf6e3';
    ctx.beginPath(); ctx.arc(0, -132, 21, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3a3f4a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -132, 21, 0, Math.PI * 2); ctx.stroke();
    const ang = time * 0.00008;
    ctx.beginPath();
    ctx.moveTo(0, -132); ctx.lineTo(Math.cos(ang) * 14, -132 + Math.sin(ang) * 14);
    ctx.moveTo(0, -132); ctx.lineTo(Math.cos(ang * 12) * 17, -132 + Math.sin(ang * 12) * 17);
    ctx.stroke();
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(-11, -44, 22, 44);
    for (const dx of [-120, 120]) {
      ctx.fillStyle = dx < 0 ? '#c94f6d' : '#3e7cb1';
      ctx.beginPath();
      ctx.moveTo(dx - 52, -34); ctx.lineTo(dx, -74); ctx.lineTo(dx + 52, -34);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#8a6a45';
      ctx.fillRect(dx - 46, -34, 92, 34);
      ctx.fillStyle = '#f6c453';
      for (let i = 0; i < 4; i++) ctx.fillRect(dx - 38 + i * 22, -26, 13, 13);
    }
  } else if (lm.kind === 'windmill') {
    shadow(ctx, 0, 6, 56);
    ctx.fillStyle = '#efe3cc';
    ctx.beginPath();
    ctx.moveTo(-34, 0); ctx.lineTo(-20, -150); ctx.lineTo(20, -150); ctx.lineTo(34, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b6543f';
    ctx.beginPath();
    ctx.moveTo(-28, -150); ctx.lineTo(0, -192); ctx.lineTo(28, -150);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(-10, -38, 20, 38);
    ctx.save();
    ctx.translate(0, -158);
    ctx.rotate(time * 0.00045);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#fdf6e3';
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(14, -96); ctx.lineTo(38, -88); ctx.lineTo(10, 0);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8a6a45'; ctx.lineWidth = 3; ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#f6c453';
    for (let i = 0; i < 26; i++) {
      const fx = (hash2(i, 9) - 0.5) * 420, fy = 30 + hash2(9, i) * 90;
      ctx.fillRect(fx, fy, 4, 12);
    }
  } else if (lm.kind === 'ruins') {
    shadow(ctx, 0, 8, 110);
    ctx.fillStyle = '#a89a86';
    for (const [dx, h] of [[-110, 96], [-58, 140], [58, 140], [110, 96]]) {
      ctx.fillRect(dx - 13, -h, 26, h);
      ctx.fillRect(dx - 19, -h - 12, 38, 14);
    }
    ctx.fillRect(-128, -168, 256, 22);
    ctx.fillStyle = '#8d7f6a';
    ctx.fillRect(-70, -30, 52, 30);
    ctx.fillRect(30, -22, 64, 22);
    ctx.fillStyle = '#5a4a3a';
    ctx.beginPath();
    ctx.moveTo(-24, 0); ctx.lineTo(0, -58); ctx.lineTo(24, 0);
    ctx.closePath(); ctx.fill();
    const flame = lit ? 1 : 0.35;
    ctx.fillStyle = `rgba(255,150,60,${0.85 * flame})`;
    ctx.beginPath();
    ctx.ellipse(0, -72 - Math.sin(time * 0.01) * 4, 15, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255,200,90,${0.3 * flame})`;
    ctx.beginPath(); ctx.arc(0, -76, 52, 0, Math.PI * 2); ctx.fill();
  } else if (lm.kind === 'observatory') {
    shadow(ctx, 0, 6, 78);
    ctx.fillStyle = '#d8cdb8';
    ctx.fillRect(-58, -92, 116, 92);
    ctx.fillStyle = '#b87333';
    ctx.beginPath();
    ctx.arc(0, -92, 62, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#8f5a28';
    ctx.fillRect(-8, -196, 16, 52);
    ctx.save();
    ctx.translate(24, -150);
    ctx.rotate(-0.7);
    ctx.fillStyle = '#c98a4b';
    ctx.fillRect(-10, -78, 20, 96);
    ctx.fillStyle = '#3a3f4a';
    ctx.fillRect(-13, -88, 26, 14);
    ctx.restore();
    ctx.fillStyle = '#ffd97a';
    ctx.fillRect(-38, -66, 16, 20);
    ctx.fillRect(22, -66, 16, 20);
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(-11, -42, 22, 42);
  } else if (lm.kind === 'shrine') {
    shadow(ctx, 0, 6, 70);
    ctx.fillStyle = '#cfe3ee';
    ctx.beginPath();
    ctx.moveTo(-64, 0); ctx.lineTo(-40, -96); ctx.lineTo(40, -96); ctx.lineTo(64, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#eef6fb';
    ctx.beginPath();
    ctx.moveTo(-76, -92); ctx.lineTo(0, -168); ctx.lineTo(76, -92);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7fb3cc'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-76, -92); ctx.lineTo(0, -168); ctx.lineTo(76, -92); ctx.stroke();
    for (const dx of [-44, 0, 44]) {
      const sway = Math.sin(time * 0.002 + dx) * 4;
      ctx.strokeStyle = '#5a7d94'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(dx, -92); ctx.lineTo(dx + sway, -62); ctx.stroke();
      ctx.fillStyle = '#bfe6f5';
      ctx.beginPath();
      ctx.moveTo(dx + sway - 10, -44); ctx.lineTo(dx + sway, -66); ctx.lineTo(dx + sway + 10, -44);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#46617a';
    ctx.fillRect(-13, -52, 26, 52);
  } else if (lm.kind === 'falls') {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 5; i++) {
      const fx = -70 + i * 34;
      ctx.fillRect(fx, -120 + Math.sin(time * 0.004 + i * 2) * 5, 15, 118);
    }
    ctx.fillStyle = '#8d9299';
    ctx.beginPath();
    ctx.moveTo(-120, -118); ctx.lineTo(-60, -168); ctx.lineTo(70, -168); ctx.lineTo(122, -118);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5d8a5a';
    ctx.beginPath();
    ctx.ellipse(0, -166, 96, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 110, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (lm.kind === 'dunes') {
    ctx.fillStyle = '#dcb878';
    ctx.beginPath();
    ctx.ellipse(0, 0, 190, 46, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#eacf96';
    ctx.beginPath();
    ctx.ellipse(-60, -6, 130, 36, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#8a6a45'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(40, -30); ctx.lineTo(40, -120); ctx.stroke();
    ctx.fillStyle = '#f2a7c3';
    ctx.beginPath();
    ctx.moveTo(40, -120); ctx.lineTo(96, -104); ctx.lineTo(40, -86);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4ecd8';
    ctx.beginPath(); ctx.arc(-70, -38, 13, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // Name plate so screenshots read as a named open world.
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'center';
  const label = lm.name;
  const w = ctx.measureText(label).width + 22;
  ctx.fillStyle = 'rgba(38,32,24,0.72)';
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y + 18, w, 26, 13);
  ctx.fill();
  ctx.fillStyle = '#fdf3d8';
  ctx.fillText(label, x, y + 36);
}

export function drawShard(ctx, shard, cam, time) {
  if (shard.taken) return;
  const x = shard.x - cam.x, y = shard.y - cam.y + Math.sin(time * 0.003 + shard.id) * 6;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(time * 0.0012 + shard.id);
  ctx.fillStyle = '#ffe27a';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? 17 : 7;
    const a = (i / 8) * Math.PI * 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,226,122,0.3)';
  ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawPerson(ctx, x, y, opts) {
  const { color, cloak, facing, walkPhase, moving, name } = opts;
  shadow(ctx, x, y + 4, 17);
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 4 : Math.sin(walkPhase * 0.4) * 1.2;
  const swing = moving ? Math.sin(walkPhase) * 9 : 0;
  ctx.strokeStyle = '#4a3a2c';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 5, y - 16 - bob * 0.4);
  ctx.lineTo(x - 5 + swing * facing, y - 1);
  ctx.moveTo(x + 5, y - 16 - bob * 0.4);
  ctx.lineTo(x + 5 - swing * facing, y - 1);
  ctx.stroke();
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 12 - bob);
  ctx.quadraticCurveTo(x - 15, y - 42 - bob, x, y - 46 - bob);
  ctx.quadraticCurveTo(x + 15, y - 42 - bob, x + 13, y - 12 - bob);
  ctx.quadraticCurveTo(x, y - 6 - bob, x - 13, y - 12 - bob);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.fillRect(x - 13, y - 30 - bob, 26, 6);
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(x, y - 54 - bob, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3d26';
  ctx.beginPath();
  ctx.arc(x, y - 58 - bob, 10.5, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.fillStyle = '#2c2620';
  ctx.beginPath();
  ctx.arc(x + 4 * facing, y - 53 - bob, 1.7, 0, Math.PI * 2);
  ctx.fill();
  // Lantern staff.
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(x + 14 * facing, y - 8 - bob);
  ctx.lineTo(x + 18 * facing, y - 52 - bob);
  ctx.stroke();
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.arc(x + 18 * facing, y - 56 - bob, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,217,122,0.35)';
  ctx.beginPath();
  ctx.arc(x + 18 * facing, y - 56 - bob, 15, 0, Math.PI * 2);
  ctx.fill();
  if (name) {
    ctx.font = '600 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(38,32,24,0.65)';
    const w = ctx.measureText(name).width + 14;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - 92 - bob, w, 20, 10);
    ctx.fill();
    ctx.fillStyle = '#fdf3d8';
    ctx.fillText(name, x, y - 78 - bob);
  }
}

export function drawCart(ctx, x, y, angle, speed, time) {
  ctx.save();
  ctx.translate(x, y);
  shadow(ctx, 0, 8, 46);
  ctx.rotate(angle);
  ctx.fillStyle = '#8a5a36';
  ctx.beginPath();
  ctx.roundRect(-42, -20, 84, 40, 12);
  ctx.fill();
  ctx.fillStyle = '#a9713f';
  ctx.beginPath();
  ctx.roundRect(-36, -15, 72, 30, 9);
  ctx.fill();
  ctx.fillStyle = '#5a3d26';
  for (const [wx, wy] of [[-28, -24], [28, -24], [-28, 24], [28, 24]]) {
    ctx.beginPath();
    ctx.arc(wx, wy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9c49a';
    ctx.lineWidth = 2.5;
    const spin = time * 0.01 * Math.min(1, Math.abs(speed) / 200);
    ctx.beginPath();
    ctx.moveTo(wx - Math.cos(spin) * 8, wy - Math.sin(spin) * 8);
    ctx.lineTo(wx + Math.cos(spin) * 8, wy + Math.sin(spin) * 8);
    ctx.stroke();
  }
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -86);
  ctx.stroke();
  const billow = Math.sin(time * 0.004) * 7 + Math.min(16, Math.abs(speed) * 0.05);
  ctx.fillStyle = '#fdf6e3';
  ctx.beginPath();
  ctx.moveTo(0, -84);
  ctx.quadraticCurveTo(38 + billow, -48, 4, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c94f6d';
  ctx.beginPath();
  ctx.moveTo(0, -84);
  ctx.quadraticCurveTo(20 + billow * 0.6, -58, 2, -34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.arc(44, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
