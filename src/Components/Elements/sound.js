// Every sound on the site, made on the spot with Web Audio: no files to load.
// To tune one, change its row below.

import { MUSIC, RATE, hz } from './music';

const KEY = 'portfolio-sound';
const VOLUME = 0.6;
const GAP = 0.05; // s; the same sound never repeats faster than this

// Each sound is a few layers. hz: [start, end] pitch, vol: loudness, lasts / after /
// attack: seconds, noise: filtered hiss instead of a tone (higher = narrower)
const SOUNDS = {
  // Playful
  // Something heavy flying past: air, with a wobbling blob in it
  whoosh: [
    { hz: [260, 1500], vol: 1.1, lasts: 0.38, attack: 0.28, noise: 1.6 },
    { hz: [150, 420], vol: 0.16, lasts: 0.36, attack: 0.24 },
  ],
  // The hit, the slap of it, the squelch as it spreads, then drops falling off
  splat: [
    { hz: [150, 38], vol: 0.75, lasts: 0.3 },
    { hz: [2600, 500], vol: 1.1, lasts: 0.09, attack: 0.001, noise: 0.6 },
    { hz: [380, 1500], vol: 1.3, lasts: 0.2, attack: 0.05, after: 0.03, noise: 5 },
    { hz: [1300, 300], vol: 0.8, lasts: 0.24, attack: 0.03, after: 0.13, noise: 4 },
    ...[[0.17, 520], [0.24, 760], [0.29, 430], [0.38, 640]].map(([after, hz]) => ({ hz: [hz, hz * 1.9], vol: 0.13, lasts: 0.06, after })),
  ],
  // Glugs that come faster and higher as it runs out, over a thick stream
  pour: [
    { hz: [240, 420], vol: 1, lasts: 0.95, attack: 0.15, noise: 0.8 },
    { hz: [900, 1500], vol: 0.35, lasts: 0.85, attack: 0.25, noise: 2 },
    ...[0.02, 0.17, 0.3, 0.41, 0.51, 0.6, 0.68, 0.75].map((after, i) => ({ hz: [130 + i * 22, 290 + i * 45], vol: 0.34 - i * 0.025, lasts: 0.13 - i * 0.006, attack: 0.015, after })),
  ],
  // The cut-out: a big sheet of card tumbling in, then slapping flat
  toss: [0, 0.13, 0.25].map((after, i) => ({ hz: [500 + i * 250, 1100 + i * 350], vol: 0.6 + i * 0.15, lasts: 0.17, attack: 0.07, after, noise: 1.3 })),
  slap: [
    { hz: [210, 60], vol: 0.7, lasts: 0.16 },
    { hz: [3200, 1100], vol: 1.2, lasts: 0.07, attack: 0.001, noise: 0.6 },
    { hz: [900, 500], vol: 0.5, lasts: 0.12, after: 0.03, noise: 3 },
  ],
  // The flight into the hero: a slide whistle over rushing air
  zoom: [
    { hz: [180, 1700], vol: 0.9, lasts: 1.25, attack: 0.95, noise: 1 },
    { hz: [196, 784], vol: 0.13, lasts: 1.2, attack: 0.9 },
  ],
  pop: [{ hz: [300, 760], vol: 0.3, lasts: 0.1 }],
  step: [
    { hz: [240, 500], vol: 0.3, lasts: 0.09 },
    { hz: [900, 350], vol: 0.3, lasts: 0.08, noise: 0.8 },
  ],
  erase: [{ hz: [1700, 3000], vol: 0.4, lasts: 0.13, attack: 0.04, noise: 1.4 }],
  boing: [{ hz: [210, 520], vol: 0.3, lasts: 0.22 }, { hz: [420, 260], vol: 0.14, lasts: 0.2, after: 0.1 }],
  note: [{ hz: [523.25, 523.25], vol: 0.34, lasts: 0.5 }, { hz: [2093, 2093], vol: 0.09, lasts: 0.09 }], // a marimba C
  // Calm: the jazz trio's own instruments. The first two are an A, for playChordNote.
  vibe: [{ hz: [440, 440], vol: 0.17, lasts: 1.1 }, { hz: [1760, 1760], vol: 0.045, lasts: 0.3 }], // a vibraphone
  tick: [{ hz: [440, 440], vol: 0.15, lasts: 0.22 }, { hz: [880, 880], vol: 0.04, lasts: 0.1 }], // the same, damped
  // The lamp's switch, then an electric piano rolling out a chord (Amaj9)
  lamp: [
    { hz: [2600, 1800], vol: 0.35, lasts: 0.03, noise: 1 },
    ...[110, 220, 277.2, 329.6, 415.3, 493.9].flatMap((hz, i) => [
      { hz: [hz, hz], vol: 0.11, lasts: 2.7 - i * 0.12, after: 0.12 + i * 0.13, attack: 0.03 },
      { hz: [hz * 2, hz * 2], vol: 0.03, lasts: 1.4, after: 0.12 + i * 0.13, attack: 0.02 },
    ]),
  ],
  // Brushes over a snare drum
  drift: [{ hz: [1300, 3000], vol: 0.4, lasts: 0.5, attack: 0.22, noise: 0.7 }],
  driftBack: [{ hz: [3000, 1300], vol: 0.4, lasts: 0.5, attack: 0.22, noise: 0.7 }],
  // Both
  open: [{ hz: [1100, 3400], vol: 0.45, lasts: 0.2, attack: 0.05, noise: 0.9 }],
  close: [{ hz: [3000, 900], vol: 0.4, lasts: 0.18, attack: 0.03, noise: 0.9 }],
  slide: [{ hz: [900, 1900], vol: 0.45, lasts: 0.3, attack: 0.12, noise: 0.8 }],
  key: [
    // Clicky, like a blue switch: a thin high click going down, a lighter one coming up
    { hz: [6800, 6200], vol: 0.9, lasts: 0.012, attack: 0.001, noise: 1.5 },
    { hz: [4100, 3900], vol: 0.22, lasts: 0.022, attack: 0.001 },
    { hz: [2600, 2200], vol: 0.35, lasts: 0.025, attack: 0.001, after: 0.012, noise: 2 },
    { hz: [7400, 6800], vol: 0.6, lasts: 0.01, attack: 0.001, after: 0.085, noise: 1.5 },
    { hz: [4700, 4500], vol: 0.12, lasts: 0.016, attack: 0.001, after: 0.085 },
  ],
};

let ctx;
let out;
let noise;
const last = {}; // when each sound was last played

let muted = false;
try {
  muted = window.localStorage.getItem(KEY) === 'off';
} catch {
  /* storage blocked: sound stays on */
}
// On only if it can really be heard: a browser that still blocks sound counts as off
export const isOn = () => !muted && ctx?.state === 'running';
// The visitor wants sound, but the browser is still waiting for a click
export const isBlocked = () => !muted && Boolean(ctx) && ctx.state !== 'running';
const watchers = new Set();
const tellWatchers = () => watchers.forEach((tell) => tell());
export const watchSound = (tell) => {
  watchers.add(tell);
  return () => watchers.delete(tell);
};
export const setMuted = (value) => {
  muted = value;
  if (out) out.gain.value = muted ? 0 : VOLUME;
  try {
    window.localStorage.setItem(KEY, muted ? 'off' : 'on');
  } catch {
    /* only lasts for this visit then */
  }
  tellWatchers();
};

// Tried as soon as the page opens, which works where the browser already trusts the
// site. Elsewhere it takes a click, tap or key; scrolling and hovering do not count.
export const unlock = () => {
  if (!window.AudioContext) return;
  if (!ctx) {
    ctx = new AudioContext();
    ctx.onstatechange = () => {
      tellWatchers();
      syncMusic();
    };
    out = ctx.createGain();
    out.gain.value = muted ? 0 : VOLUME;
    out.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    noise.getChannelData(0).forEach((_, i, data) => { data[i] = Math.random() * 2 - 1; });
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
};
['pointerdown', 'pointerup', 'click', 'keydown'].forEach((type) => window.addEventListener(type, (e) => {
  // The toggle unlocks by itself; doing it here first would make its click a "turn off"
  if (!e.target.closest?.('[data-sound-toggle]')) unlock();
}, { capture: true, passive: true }));
// No music from a tab that is out of sight or a locked phone
document.addEventListener('visibilitychange', () => {
  if (document.hidden) ctx?.suspend().catch(() => {});
  else unlock();
});

const playLayer = (when, bend, pan, { hz, vol, lasts, attack = 0.004, noise: q }) => {
  const source = q ? ctx.createBufferSource() : ctx.createOscillator();
  const filter = q && ctx.createBiquadFilter();
  if (q) {
    source.buffer = noise;
    source.loop = true;
    filter.type = 'bandpass';
    filter.Q.value = q;
  }
  const pitch = (filter || source).frequency;
  pitch.setValueAtTime(hz[0] * bend, when);
  pitch.exponentialRampToValueAtTime(hz[1] * bend, when + lasts);
  const level = ctx.createGain();
  level.gain.setValueAtTime(0, when);
  level.gain.linearRampToValueAtTime(vol, when + attack);
  level.gain.exponentialRampToValueAtTime(0.0001, when + lasts);
  (filter ? source.connect(filter) : source).connect(level);
  if (pan && ctx.createStereoPanner) {
    const side = ctx.createStereoPanner();
    side.pan.value = pan;
    level.connect(side).connect(out);
  } else {
    level.connect(out);
  }
  source.start(when);
  source.stop(when + lasts);
};

// Plays a sound, `delay` seconds from now. Silent until the browser allows it.
// `bend` multiplies its pitch; left out, it varies a little so repeats do not sound
// mechanical.
// `pan` places it from left, -1, to right, 1.
export const play = (name, delay = 0, bend = 0.93 + Math.random() * 0.14, pan = 0) => {
  if (muted || ctx?.state !== 'running') {
    if (delay) setTimeout(play, delay * 1000, name, 0, bend, pan); // it may be allowed by then
    return;
  }
  const when = ctx.currentTime + delay;
  if (Math.abs(when - last[name]) < GAP) return;
  last[name] = when;
  SOUNDS[name].forEach((layer) => playLayer(when + (layer.after ?? 0), bend, pan, layer));
};

// A marimba note, in semitones above C and in tune with the playful music
export const playNote = (semitones, delay = 0) => play('note', delay, 2 ** (semitones / 12));

// A note from the chord the music is on at that moment, so it always fits in; `step`
// climbs through the chord. For the sounds that are an A: 'vibe' and 'tick'.
export const playChordNote = (step, delay = 0, name = 'vibe') => {
  const { chords, beat } = MUSIC[playing.name] ?? MUSIC.calm;
  const time = playing.source ? ctx.currentTime + delay - playing.start : 0;
  const [, ...notes] = chords[Math.floor(time / (4 * beat)) % chords.length];
  const midi = notes[step % notes.length] + 12 * (1 + Math.floor(step / notes.length));
  play(name, delay, hz(midi) / 440);
};

// For scroll-driven motion: feed it a count, and it plays `up` when the count
// rises and `down` when it falls: a sound's name, or a function given the count. `heard` false keeps count without a sound.
export const stepSound = (up, down) => {
  let count = 0;
  return (next, heard = true) => {
    if (heard && next !== count) {
      const sound = next > count ? up : down;
      if (typeof sound === 'function') sound(next);
      else play(sound);
    }
    count = next;
  };
};

// The notes are worked out in a worker: seconds of work on a phone, which would
// otherwise hold up the splash.
const renderLoop = (name) =>
  new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./musicWorker.js', import.meta.url), { type: 'module' });
    worker.onerror = reject;
    worker.onmessage = ({ data }) => {
      const buffer = ctx.createBuffer(1, data.length, RATE);
      buffer.copyToChannel(data, 0);
      resolve(buffer);
      worker.terminate();
    };
    worker.postMessage(name);
  });

const loops = {};
let wanted = null;
let held = false;
let playing = { name: null };
const syncMusic = async () => {
  if (ctx?.state !== 'running' || playing.name === wanted) return;
  if (playing.source) {
    playing.level.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
    playing.source.stop(ctx.currentTime + 2);
  }
  const mine = { name: held ? null : wanted };
  playing = mine;
  if (!wanted) return;
  loops[wanted] ??= renderLoop(wanted); // while held too, so it is ready in time
  if (held) return;
  const buffer = await loops[wanted];
  if (playing !== mine) return; // moved on to another theme meanwhile
  mine.level = ctx.createGain();
  mine.level.gain.setValueAtTime(0, ctx.currentTime);
  mine.level.gain.setTargetAtTime(MUSIC[mine.name].volume, ctx.currentTime, 0.8);
  mine.source = ctx.createBufferSource();
  mine.source.buffer = buffer;
  mine.source.loop = true;
  mine.source.connect(mine.level).connect(out);
  mine.source.start();
  mine.start = ctx.currentTime;
};
// 'playful', 'calm' or null. Asking for what is already playing leaves it alone.
export const setMusic = (name) => {
  wanted = name;
  syncMusic();
};
// Keeps new music from starting, for the splash; what is already playing goes on.
export const holdMusic = (value) => {
  held = value;
  if (held && !playing.source) playing = { name: null }; // calls off one about to start
  syncMusic();
};

unlock();
