// Tiny WebAudio score: a slow plucked scale over a soft drone,
// plus footsteps-free chimes for shards and quest arrivals. Starts
// on the first key or click, as browsers require a gesture.

let ctx = null;
let master = null;
let step = 0;
let timer = null;

const SCALE = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3, 659.3];
const MELODY = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 7, 5, 4, 2, 1];

function pluck(freq, gain, dur) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(gain, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  osc.connect(amp).connect(master);
  osc.start();
  osc.stop(ctx.currentTime + dur);
}

export function startAudio() {
  if (ctx) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    return;
  }
  master = ctx.createGain();
  master.gain.value = 0.16;
  master.connect(ctx.destination);
  const drone = ctx.createOscillator();
  const droneGain = ctx.createGain();
  drone.type = 'sine';
  drone.frequency.value = 130.8;
  droneGain.gain.value = 0.05;
  drone.connect(droneGain).connect(master);
  drone.start();
  timer = setInterval(() => {
    pluck(SCALE[MELODY[step % MELODY.length]], 0.5, 1.4);
    if (step % 4 === 0) pluck(SCALE[MELODY[step % MELODY.length]] / 2, 0.35, 2.2);
    step++;
  }, 620);
}

export function chime(kind) {
  if (!ctx) return;
  if (kind === 'shard') {
    pluck(880, 0.5, 0.7);
    setTimeout(() => pluck(1318.5, 0.45, 0.9), 90);
  } else if (kind === 'quest') {
    [523.3, 659.3, 784.0, 1046.5].forEach((f, i) =>
      setTimeout(() => pluck(f, 0.5, 1.2), i * 130));
  } else if (kind === 'talk') {
    pluck(440, 0.35, 0.5);
  }
}
