// Sablemere Crossing — an original open-world errand across one
// continuous vale: eight lantern tasks, twelve starshards, four
// neighbours to talk to, and a sail-cart that rolls and floats.
// Keyboard moves, mouse aims the lantern, M folds out the map.

import {
  WORLD_W, WORLD_H, LANDMARKS, biomeAt, inWater, nearRoad,
  scatterProps, scatterHouses,
} from './world.js';
import { QUESTS, NPCS, SHARDS } from './quests.js';
import {
  drawTerrain, drawWaters, drawRoads, drawProp, drawHouse,
  drawLandmark, drawShard, drawPerson, drawCart,
} from './render.js';
import { drawHud, drawCompass, drawMinimap, drawFullMap, drawDialogue } from './ui.js';
import { startAudio, chime } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const VIEW = { w: 1280, h: 720 };

const props = scatterProps();
const houses = scatterHouses();

const player = {
  x: 760, y: 2820, vx: 0, vy: 0, facing: 1,
  walkPhase: 0, moving: false, stamina: 1,
};
const cart = { x: 880, y: 2900, angle: -0.4, speed: 0, parked: true };
const state = {
  questIndex: 0,
  shards: 0,
  riding: false,
  mapOpen: false,
  message: 'Old Fen waves from the dock. Press E by the sail-cart, or walk the pale road.',
  messageUntil: performance.now() + 9000,
  dialogue: null,
  discovered: new Set(['harbor']),
  lit: new Set(),
  dayT: 0.32,
  mouse: { x: 900, y: 300 },
  particles: [],
};

const keys = new Set();
addEventListener('keydown', (e) => {
  startAudio();
  const k = e.key.toLowerCase();
  keys.add(k);
  if (k === 'm') state.mapOpen = !state.mapOpen;
  if (k === 'e') interact();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  state.mouse.x = (e.clientX - r.left) * (VIEW.w / r.width);
  state.mouse.y = (e.clientY - r.top) * (VIEW.h / r.height);
});
canvas.addEventListener('click', () => {
  startAudio();
  // Click to walk toward a point: mouse-only travellers welcome.
  const cam = camera();
  const tx = cam.x + state.mouse.x, ty = cam.y + state.mouse.y;
  const dx = tx - player.x, dy = ty - player.y;
  const d = Math.hypot(dx, dy) || 1;
  player.vx += (dx / d) * 260;
  player.vy += (dy / d) * 260;
  burst(tx, ty, '#f6c453', 8);
});

function camera() {
  const focus = state.riding ? cart : player;
  return {
    x: Math.max(-160, Math.min(WORLD_W - VIEW.w + 160, focus.x - VIEW.w / 2)),
    y: Math.max(-120, Math.min(WORLD_H - VIEW.h + 120, focus.y - VIEW.h / 2)),
  };
}

function questTarget() {
  const q = QUESTS[state.questIndex];
  if (!q) return null;
  return LANDMARKS.find((lm) => lm.id === q.target);
}

function say(text, seconds = 6) {
  state.message = text;
  state.messageUntil = performance.now() + seconds * 1000;
}

function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    state.particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 190,
      vy: -Math.random() * 170 - 30,
      life: 1, color,
    });
  }
}

function interact() {
  const focus = state.riding ? cart : player;
  if (state.riding) {
    state.riding = false;
    cart.parked = true;
    player.x = cart.x + 56;
    player.y = cart.y + 30;
    say('You step off the sail-cart. The sail folds with a sigh.');
    return;
  }
  const dc = Math.hypot(player.x - cart.x, player.y - cart.y);
  if (dc < 110) {
    state.riding = true;
    cart.parked = false;
    say('Aboard the sail-cart! W A S D to drive, Shift for sail-wind.');
    chime('talk');
    return;
  }
  for (const npc of NPCS) {
    if (Math.hypot(player.x - npc.x, player.y - npc.y) < 120) {
      const line = npc.lines[Math.floor(Math.random() * npc.lines.length)];
      state.dialogue = { npc, line, until: performance.now() + 6500 };
      chime('talk');
      return;
    }
  }
  const target = questTarget();
  if (target && Math.hypot(focus.x - target.x, focus.y - target.y) < 240) {
    const q = QUESTS[state.questIndex];
    state.lit.add(target.id);
    state.discovered.add(target.id);
    burst(target.x, target.y - 80, '#ffd97a', 42);
    chime('quest');
    say(q.done, 8);
    state.questIndex++;
    return;
  }
  say('Nothing to use here. Follow the compass star to your task.');
}

function update(dt) {
  state.dayT = (state.dayT + dt / 420) % 1;
  let ix = 0, iy = 0;
  if (keys.has('a') || keys.has('arrowleft')) ix -= 1;
  if (keys.has('d') || keys.has('arrowright')) ix += 1;
  if (keys.has('w') || keys.has('arrowup')) iy -= 1;
  if (keys.has('s') || keys.has('arrowdown')) iy += 1;
  const len = Math.hypot(ix, iy) || 1;
  ix /= len; iy /= len;
  const sprint = keys.has('shift') && state.stamina > 0.02;

  if (state.riding) {
    const boost = sprint ? 1.55 : 1;
    if (ix || iy) {
      const want = Math.atan2(iy, ix);
      let diff = want - cart.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      cart.angle += diff * Math.min(1, dt * 3.2);
      cart.speed += (430 * boost - cart.speed) * Math.min(1, dt * 1.6);
    } else {
      cart.speed += (0 - cart.speed) * Math.min(1, dt * 1.1);
    }
    cart.x += Math.cos(cart.angle) * cart.speed * dt;
    cart.y += Math.sin(cart.angle) * cart.speed * dt;
    cart.x = Math.max(50, Math.min(WORLD_W - 50, cart.x));
    cart.y = Math.max(50, Math.min(WORLD_H - 50, cart.y));
    player.x = cart.x;
    player.y = cart.y;
    player.moving = Math.abs(cart.speed) > 24;
    player.walkPhase += dt * 6;
    if (sprint && player.moving) state.stamina = Math.max(0, state.stamina - dt * 0.14);
    else state.stamina = Math.min(1, state.stamina + dt * 0.1);
  } else {
    const water = inWater(player.x, player.y);
    let speed = sprint ? 335 : 218;
    if (water) speed *= 0.45;
    else if (nearRoad(player.x, player.y)) speed *= 1.18;
    else if (biomeAt(player.x, player.y) === 'snow') speed *= 0.82;
    player.vx += (ix * speed - player.vx) * Math.min(1, dt * 9);
    player.vy += (iy * speed - player.vy) * Math.min(1, dt * 9);
    player.x += player.vx * dt;
    player.y += player.vy * dt;
    player.x = Math.max(40, Math.min(WORLD_W - 40, player.x));
    player.y = Math.max(40, Math.min(WORLD_H - 40, player.y));
    player.moving = Math.hypot(player.vx, player.vy) > 26;
    if (player.moving) {
      player.walkPhase += dt * (sprint ? 13 : 9.5);
      if (Math.abs(player.vx) > 12) player.facing = player.vx > 0 ? 1 : -1;
    }
    if (sprint && player.moving) state.stamina = Math.max(0, state.stamina - dt * 0.2);
    else state.stamina = Math.min(1, state.stamina + dt * 0.13);
  }

  for (const shard of SHARDS) {
    if (!shard.taken && Math.hypot(player.x - shard.x, player.y - shard.y) < 56) {
      shard.taken = true;
      state.shards++;
      burst(shard.x, shard.y, '#ffe27a', 22);
      chime('shard');
      say('Starshard gathered (' + state.shards + ' of 12). It hums a small tune.');
    }
  }
  for (const lm of LANDMARKS) {
    if (!state.discovered.has(lm.id) &&
        Math.hypot(player.x - lm.x, player.y - lm.y) < 340) {
      state.discovered.add(lm.id);
      say('Discovered: ' + lm.name + '. ' + lm.blurb, 7);
    }
  }
  state.particles = state.particles.filter((p) => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.life -= dt * 0.9;
    return p.life > 0;
  });
  if (state.dialogue && performance.now() > state.dialogue.until) state.dialogue = null;
}

function placeName() {
  let best = null, bestD = 460;
  for (const lm of LANDMARKS) {
    const d = Math.hypot(player.x - lm.x, player.y - lm.y);
    if (d < bestD) { bestD = d; best = lm; }
  }
  if (best) return best.name;
  const water = inWater(player.x, player.y);
  if (water) return water.name;
  return {
    snow: 'the Snowfields', pine: 'the Pinewood', meadow: 'the Green Vale',
    dunes: 'the Amber Dunes', highland: 'the Copper Highlands',
  }[biomeAt(player.x, player.y)];
}

function clockText() {
  const hours = 6 + state.dayT * 14;
  const h = Math.floor(hours), m = Math.floor((hours - h) * 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}

function draw(time) {
  const cam = camera();
  drawTerrain(ctx, cam, VIEW);
  drawWaters(ctx, cam, time);
  drawRoads(ctx, cam);

  // Painter order: everything with a world y, sorted.
  const drawables = [];
  for (const p of props) drawables.push({ y: p.y, fn: () => drawProp(ctx, p, cam, time) });
  for (const h of houses) drawables.push({ y: h.y, fn: () => drawHouse(ctx, h, cam) });
  for (const lm of LANDMARKS) {
    drawables.push({ y: lm.y, fn: () => drawLandmark(ctx, lm, cam, time, state.lit.has(lm.id)) });
  }
  for (const shard of SHARDS) drawables.push({ y: shard.y, fn: () => drawShard(ctx, shard, cam, time) });
  for (const npc of NPCS) {
    drawables.push({
      y: npc.y,
      fn: () => drawPerson(ctx, npc.x - cam.x, npc.y - cam.y, {
        color: npc.color, cloak: npc.color, facing: -1,
        walkPhase: time * 0.002 + npc.x, moving: false, name: npc.name,
      }),
    });
  }
  drawables.push({
    y: cart.y + (state.riding ? 1 : 0),
    fn: () => drawCart(ctx, cart.x - cam.x, cart.y - cam.y, cart.angle, cart.speed, time),
  });
  if (!state.riding) {
    drawables.push({
      y: player.y,
      fn: () => drawPerson(ctx, player.x - cam.x, player.y - cam.y, {
        color: '#c94f6d', cloak: '#2e6f8e', facing: player.facing,
        walkPhase: player.walkPhase, moving: player.moving, name: 'You · lantern-bearer',
      }),
    });
  } else {
    drawables.push({
      y: cart.y + 2,
      fn: () => drawPerson(ctx, cart.x - cam.x, cart.y - cam.y - 6, {
        color: '#c94f6d', cloak: '#2e6f8e', facing: Math.cos(cart.angle) >= 0 ? 1 : -1,
        walkPhase: player.walkPhase, moving: false, name: null,
      }),
    });
  }
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.fn();

  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x - cam.x, p.y - cam.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Objective beacon: a soft column of light at the current task.
  const target = questTarget();
  if (target) {
    const tx = target.x - cam.x, ty = target.y - cam.y;
    if (tx > -80 && tx < VIEW.w + 80 && ty > -80 && ty < VIEW.h + 80) {
      const pulse = 0.5 + Math.sin(time * 0.004) * 0.18;
      ctx.fillStyle = `rgba(255,214,110,${pulse * 0.35})`;
      ctx.beginPath();
      ctx.ellipse(tx, ty, 86, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f6c453';
      ctx.font = '700 30px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('★', tx, ty - 196 + Math.sin(time * 0.004) * 7);
      ctx.textAlign = 'left';
    }
  }

  // Golden-hour tint as the day runs late.
  const dusk = Math.max(0, state.dayT - 0.72) / 0.28;
  if (dusk > 0) {
    ctx.fillStyle = `rgba(120,60,90,${dusk * 0.22})`;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  }

  drawHud(ctx, {
    quest: QUESTS[state.questIndex] || null,
    questIndex: state.questIndex,
    shards: state.shards,
    riding: state.riding,
    clock: clockText(),
    placeName: placeName(),
    message: performance.now() < state.messageUntil ? state.message : null,
    stamina: state.stamina,
  });
  drawCompass(ctx, player, target);
  drawMinimap(ctx, player, target);
  if (state.dialogue) drawDialogue(ctx, state.dialogue.npc, state.dialogue.line);
  if (state.mapOpen) {
    drawFullMap(ctx, player, target, QUESTS[state.questIndex] || null, state.discovered);
  }
}

// Screenshot scenes: ?scene=harbor|town|map|ruins places the
// traveller mid-journey so the maker's screenshots show the vale
// at its most complete. Normal play never passes a scene.
function applyScene() {
  const scene = new URLSearchParams(location.search).get('scene');
  if (!scene) return;
  if (scene === 'harbor') {
    player.x = 820; player.y = 2830; player.facing = 1;
    cart.x = 960; cart.y = 2890;
    state.shards = 2;
    SHARDS[0].taken = true; SHARDS[10].taken = true;
    say('Lantern Harbor: take the parcel north-east, or board the sail-cart.', 60);
  } else if (scene === 'town') {
    player.x = 1930; player.y = 2580;
    cart.x = 1740; cart.y = 2680; cart.angle = 0.5;
    state.questIndex = 1;
    state.lit.add('town');
    state.discovered.add('town');
    state.shards = 4;
    say('Brindle Market: parcel stamped. Next, Windmill Hill.', 60);
  } else if (scene === 'map') {
    player.x = 2320; player.y = 1760;
    state.questIndex = 4;
    state.shards = 7;
    for (const id of ['harbor', 'town', 'windmill', 'shrine', 'falls']) {
      state.discovered.add(id);
      state.lit.add(id);
    }
    state.mapOpen = true;
  } else if (scene === 'ruins') {
    player.x = 3300; player.y = 2770;
    cart.x = 3120; cart.y = 2860; cart.angle = -0.3;
    state.questIndex = 5;
    state.shards = 9;
    for (const id of ['harbor', 'town', 'windmill', 'shrine', 'falls', 'observatory']) {
      state.discovered.add(id);
      state.lit.add(id);
    }
    state.discovered.add('ruins');
    say('Ember Ruins: press E at the beacon to light it.', 60);
  }
}
applyScene();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.mapOpen) update(dt);
  draw(now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
