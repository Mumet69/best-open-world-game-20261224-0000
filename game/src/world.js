// Sablemere Crossing — world data: terrain, landmarks, roads, props.
// The vale is one continuous map, 4800 x 3600 world units, crossed on
// foot or by sail-cart. Everything here is deterministic: a seeded
// generator lays out trees, rocks and flowers the same way every load.

export const WORLD_W = 4800;
export const WORLD_H = 3600;

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const LANDMARKS = [
  { id: 'harbor', name: 'Lantern Harbor', x: 620, y: 2920, kind: 'harbor',
    blurb: 'Fishing boats, gulls and the first lantern of the vale.' },
  { id: 'town', name: 'Brindle Market', x: 2050, y: 2380, kind: 'town',
    blurb: 'Stalls, a bell tower and the parcel office.' },
  { id: 'windmill', name: 'Windmill Hill', x: 1380, y: 1560, kind: 'windmill',
    blurb: 'Four sails turning over wheat and poppies.' },
  { id: 'ruins', name: 'Ember Ruins', x: 3350, y: 2620, kind: 'ruins',
    blurb: 'Broken arches where the old beacon once burned.' },
  { id: 'observatory', name: 'Copper Observatory', x: 3980, y: 1180, kind: 'observatory',
    blurb: 'A domed eye that watches the starshards fall.' },
  { id: 'shrine', name: 'Frozen Shrine', x: 1180, y: 520, kind: 'shrine',
    blurb: 'Ice bells ring softly above the pine line.' },
  { id: 'falls', name: 'Mirrormere Falls', x: 2620, y: 900, kind: 'falls',
    blurb: 'A lake that reflects the sky twice.' },
  { id: 'dunes', name: 'Amber Dunes', x: 4050, y: 3050, kind: 'dunes',
    blurb: 'Warm sand, glass cacti and buried bells.' },
];

// Roads are polylines the renderer strokes as a pale route with a
// dashed centre line; the map overlay draws the same polylines, so
// the map always matches the world.
export const ROADS = [
  [[620, 2920], [1150, 2720], [1600, 2560], [2050, 2380]],
  [[2050, 2380], [1820, 1980], [1380, 1560]],
  [[1380, 1560], [1250, 1040], [1180, 520]],
  [[2050, 2380], [2450, 2520], [2950, 2580], [3350, 2620]],
  [[3350, 2620], [3720, 2880], [4050, 3050]],
  [[2050, 2380], [2320, 1760], [2620, 900]],
  [[2620, 900], [3300, 980], [3980, 1180]],
  [[3980, 1180], [3920, 1900], [3350, 2620]],
  [[1380, 1560], [2050, 1400], [2620, 900]],
];

// Rivers and the lake: walkers wade slowly, the sail-cart floats.
export const WATERS = [
  { x: 2620, y: 900, rx: 620, ry: 330, name: 'Mirrormere' },
  { x: 420, y: 3150, rx: 760, ry: 420, name: 'Sable Sea' },
  { x: 3300, y: 1980, rx: 300, ry: 520, name: 'Longmere' },
];

export function biomeAt(x, y) {
  if (y < 780) return 'snow';
  if (x > 3450 && y > 2350) return 'dunes';
  if (x < 1500 && y < 1900) return 'pine';
  if (x > 3300 && y < 1700) return 'highland';
  return 'meadow';
}

export function inWater(x, y) {
  for (const w of WATERS) {
    const dx = (x - w.x) / w.rx, dy = (y - w.y) / w.ry;
    if (dx * dx + dy * dy < 1) return w;
  }
  return null;
}

export function nearRoad(x, y) {
  for (const road of ROADS) {
    for (let i = 0; i + 1 < road.length; i++) {
      const [ax, ay] = road[i], [bx, by] = road[i + 1];
      const vx = bx - ax, vy = by - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)));
      const dx = x - (ax + vx * t), dy = y - (ay + vy * t);
      if (dx * dx + dy * dy < 42 * 42) return true;
    }
  }
  return false;
}

const PROP_KINDS = {
  snow: ['pineSnow', 'rock', 'icebell'],
  pine: ['pine', 'pine', 'rock', 'mushroom'],
  meadow: ['oak', 'flower', 'flower', 'rock', 'bush'],
  dunes: ['cactus', 'rock', 'bone'],
  highland: ['pine', 'rock', 'flower', 'standingStone'],
};

export function scatterProps() {
  const rnd = mulberry(20261224);
  const props = [];
  for (let i = 0; i < 2600; i++) {
    const x = 60 + rnd() * (WORLD_W - 120);
    const y = 60 + rnd() * (WORLD_H - 120);
    if (inWater(x, y) || nearRoad(x, y)) continue;
    let clear = true;
    for (const lm of LANDMARKS) {
      const dx = x - lm.x, dy = y - lm.y;
      if (dx * dx + dy * dy < 210 * 210) { clear = false; break; }
    }
    if (!clear) continue;
    const kinds = PROP_KINDS[biomeAt(x, y)];
    props.push({ x, y, kind: kinds[(rnd() * kinds.length) | 0], s: 0.75 + rnd() * 0.7, flip: rnd() < 0.5 });
  }
  props.sort((a, b) => a.y - b.y);
  return props;
}

// Houses of Brindle Market and the harbor cottages, drawn as little
// roofed blocks around their landmark centres.
export function scatterHouses() {
  const rnd = mulberry(777);
  const houses = [];
  const clusters = [
    { cx: 2050, cy: 2380, n: 16, r: 300 },
    { cx: 620, cy: 2920, n: 9, r: 240 },
    { cx: 3980, cy: 1180, n: 5, r: 200 },
  ];
  for (const c of clusters) {
    for (let i = 0; i < c.n; i++) {
      const a = rnd() * Math.PI * 2, d = 90 + rnd() * c.r;
      const x = c.cx + Math.cos(a) * d, y = c.cy + Math.sin(a) * d * 0.72;
      if (inWater(x, y) || nearRoad(x, y)) continue;
      houses.push({ x, y, w: 54 + rnd() * 36, h: 44 + rnd() * 26, hue: rnd() });
    }
  }
  houses.sort((a, b) => a.y - b.y);
  return houses;
}
