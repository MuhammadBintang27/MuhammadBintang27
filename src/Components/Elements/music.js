// Background music, one loop per theme. A chord is midi notes, root first, one per
// bar; the tune has eight steps to a bar, 0 is a rest.
const Cmaj7 = [48, 59, 64, 67];
const Am7 = [45, 60, 64, 67];
const Dm7 = [50, 60, 65, 69];
const G9 = [43, 59, 65, 69];
const Fmaj7 = [41, 60, 64, 69];
const Em7 = [40, 59, 62, 67];
const G13 = [43, 59, 62, 64, 65];
const Bm9 = [47, 57, 61, 62, 66];
const E13 = [40, 56, 61, 62, 66];
const E7b9 = [40, 56, 59, 62, 65];
const Amaj9 = [45, 59, 61, 64, 68];
const Fs7b9 = [42, 58, 61, 64, 67];
const Dmaj9 = [50, 57, 61, 64, 66];
const Csm7 = [49, 56, 59, 61, 64];
export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const flat = (midi, rest) => ({ hz: [hz(midi), hz(midi)], ...rest });

// An electric piano: a soft tone with a bell that dies away first
const keys = (n, { vol, ...rest }) => [
  flat(n, { ...rest, vol }),
  flat(n + 12, { ...rest, vol: vol * 0.25, lasts: rest.lasts * 0.6 }),
  flat(n + 24, { ...rest, vol: vol * 0.12, lasts: 0.12 }),
];

export const MUSIC = {
  // Bossa nova: plucked guitar, rim clicks and a light shaker
  playful: {
    volume: 0.33,
    beat: 0.47, // seconds; higher is slower
    chords: [Cmaj7, Am7, Dm7, G9, Cmaj7, Am7, Dm7, G9, Fmaj7, Em7, Dm7, G9, Cmaj7, Am7, Dm7, G9],
    tune: [
      79, 0, 0, 76, 0, 0, 74, 0, 76, 0, 0, 72, 0, 0, 0, 0, 77, 0, 0, 74, 0, 0, 72, 0, 74, 0, 0, 71, 0, 0, 0, 0,
      0, 0, 76, 0, 79, 0, 83, 0, 81, 0, 0, 79, 0, 0, 76, 0, 77, 0, 0, 0, 76, 0, 74, 0, 74, 0, 0, 0, 0, 0, 0, 0,
      81, 0, 0, 79, 0, 0, 77, 0, 79, 0, 0, 76, 0, 0, 74, 0, 77, 0, 0, 74, 0, 0, 72, 0, 71, 0, 0, 74, 0, 0, 79, 0,
      76, 0, 0, 0, 0, 0, 0, 0, 0, 0, 72, 0, 76, 0, 79, 0, 77, 0, 0, 76, 0, 0, 74, 0, 71, 0, 0, 0, 0, 0, 67, 0,
    ],
    bar: ([root, ...chord], beat, i) => [
      ...[[0, 0], [1.5, 7], [2, 7], [3.5, 0]].map(([b, up]) => flat(root - 12 + up, { vol: b % 1 ? 0.2 : 0.34, lasts: beat * 1.8, attack: 0.008, after: b * beat })),
      ...(i % 2 ? [0.5, 1.5, 3] : [0, 1, 2.5]).flatMap((b) => chord.map((n, k) => flat(n, { vol: 0.11, lasts: 0.6, wave: 'triangle', after: b * beat + k * 0.008 }))),
      ...chord.map((n) => flat(n, { vol: 0.03, lasts: beat * 7, attack: beat * 2 })),
      ...(i % 2 ? [1, 2] : [0, 1.5, 3]).map((b) => flat(86, { vol: 0.09, lasts: 0.04, wave: 'triangle', after: b * beat })),
      ...Array.from({ length: 8 }, (_, k) => ({ hz: [1, 1], noise: 1, vol: k % 2 ? 0.025 : 0.045, lasts: 0.07, attack: 0.02, after: (k * beat) / 2 })),
    ],
    lead: (n, after, beat, steps) => keys(n, { vol: 0.14, lasts: beat * Math.min(3, 0.8 + steps * 0.5), attack: 0.01, after }),
  },
  // A late-night jazz trio in A, 32 bars: theme, theme, bridge, theme
  calm: {
    volume: 0.51,
    beat: 0.58, // seconds; higher is slower
    chords: [
      Bm9, E13, Amaj9, Fs7b9, Bm9, E13, Amaj9, Fs7b9, Bm9, E13, Amaj9, Fs7b9, Bm9, E13, Amaj9, Amaj9,
      Dmaj9, G13, Csm7, Fs7b9, Bm9, Bm9, E13, E7b9, Bm9, E13, Amaj9, Fs7b9, Bm9, E13, Amaj9, Fs7b9,
    ],
    tune: [
      0, 0, 66, 69, 73, 0, 71, 69, 68, 0, 0, 66, 0, 0, 64, 0, 71, 0, 0, 0, 68, 0, 64, 0, 0, 0, 70, 0, 73, 76, 79, 0,
      78, 0, 0, 74, 0, 73, 71, 0, 73, 0, 0, 71, 0, 68, 0, 0, 69, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 70, 73, 76, 0,
      74, 0, 66, 69, 73, 0, 71, 69, 68, 0, 0, 66, 0, 0, 64, 0, 71, 0, 0, 0, 76, 0, 73, 0, 0, 79, 0, 78, 76, 0, 73, 70,
      74, 0, 0, 78, 0, 81, 0, 0, 80, 0, 78, 0, 76, 0, 73, 0, 76, 0, 0, 0, 71, 0, 69, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      78, 0, 0, 0, 76, 0, 73, 0, 77, 0, 0, 0, 76, 0, 74, 71, 76, 0, 0, 0, 71, 0, 68, 0, 73, 0, 0, 70, 0, 0, 67, 0,
      66, 0, 69, 0, 73, 0, 0, 0, 0, 0, 74, 0, 73, 0, 69, 0, 71, 0, 0, 73, 0, 0, 78, 0, 77, 0, 0, 74, 0, 71, 68, 0,
      74, 0, 66, 69, 73, 0, 71, 69, 68, 0, 0, 66, 0, 0, 64, 0, 71, 0, 0, 0, 68, 0, 64, 0, 0, 0, 70, 0, 73, 76, 79, 0,
      78, 0, 0, 74, 0, 73, 71, 0, 73, 0, 0, 71, 0, 68, 0, 0, 69, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    ],
    // Everything at .66 is a swung off-beat
    bar: ([root, ...chord], beat, i, [nextRoot]) => [
      // The bass walks a note per beat, the last one a semitone above where it is going
      ...[root, chord[1] - 12, root + 7, nextRoot + 1].flatMap((n, b) => [
        flat(n, { vol: b % 2 ? 0.2 : 0.25, lasts: beat * 1.35, attack: 0.008, after: b * beat }),
        flat(n + 12, { vol: 0.06, lasts: beat * 0.5, after: b * beat }),
      ]),
      ...[[[0, 1.5], [1.66, 0.7]], [[0.66, 0.7], [2.66, 1.4]], [[1, 0.6], [2.66, 1.2]], [[0, 1.2], [3, 0.6]]][i % 4].flatMap(([b, long]) =>
        chord.flatMap((n, k) => keys(n, { vol: 0.062, lasts: beat * (0.6 + long), attack: 0.01, after: b * beat + k * 0.008 }))),
      // Ride cymbal, and the hi-hat's foot on two and four
      ...[0, 1, 1.66, 2, 3, 3.66].map((b) => ({ hz: [1, 1], noise: 1, vol: b % 2 === 1 ? 0.05 : 0.032, lasts: 0.28, attack: 0.003, after: b * beat })),
      ...[1, 3].map((b) => ({ hz: [1, 1], noise: 1, vol: 0.05, lasts: 0.05, after: b * beat })),
      ...(i % 4 === 3 ? [{ hz: [330, 200], vol: 0.07, lasts: 0.07, after: beat * 3.66 }] : []),
    ],
    // Off-beats swing too, and the longer notes are brushed from a semitone below
    lead: (n, after, beat, steps) => {
      const at = after + (Math.round((after / beat) * 2) % 2) * beat * 0.16;
      return [
        ...keys(n, { vol: 0.13, lasts: beat * Math.min(3.4, 0.9 + steps * 0.55), attack: 0.006, after: at }),
        ...(steps > 2 ? [flat(n - 1, { vol: 0.05, lasts: 0.08, after: at - 0.055 })] : []),
      ];
    },
  },
};
export const RATE = 24000; // plenty for these sounds, and half the memory

// Adds one note to a loop, sample by sample. What rings on past the end is added to
// the start instead, so the seam cannot be heard.
const addNote = (data, { hz: [from, to], vol, lasts, after = 0, attack = 0.004, wave, noise: hiss }) => {
  const start = Math.round(after * RATE);
  const rise = attack * RATE;
  const count = Math.round(lasts * RATE);
  const release = 0.006 * RATE;
  const fall = (0.0001 / vol) ** (1 / (count - rise));
  const slide = (to / from) ** (1 / count);
  let step = from / RATE;
  let phase = 0;
  let level = vol;
  let before = 0;
  for (let i = 0; i < count; i++) {
    let v;
    if (hiss) {
      const next = Math.random() * 2 - 1;
      v = (next - before) / 2; // the difference keeps only the high end
      before = next;
    } else {
      v = Math.sin(2 * Math.PI * phase);
      if (wave === 'triangle') v = (Math.asin(v) * 2) / Math.PI;
    }
    phase = (phase + step) % 1;
    step *= slide;
    if (i > rise) level *= fall;
    data[(start + i) % data.length] += v * (i < rise ? (vol * i) / rise : level) * Math.min(1, (count - i) / release);
  }
};

// One round of a theme's music as samples, RATE of them a second
export const renderMusic = (name) => {
  const { beat, chords, tune, bar, lead } = MUSIC[name];
  const data = new Float32Array(Math.round(chords.length * 4 * beat * RATE));
  const notes = [
    ...chords.flatMap((chord, i) => bar(chord, beat, i, chords[(i + 1) % chords.length]).map((n) => ({ ...n, after: (n.after ?? 0) + i * 4 * beat }))),
    ...tune.flatMap((n, i) => {
      if (!n) return [];
      const next = tune.findIndex((m, k) => k > i && m);
      return lead(n, (i * beat) / 2, beat, (next < 0 ? tune.length : next) - i);
    }),
  ];
  notes.forEach((note) => addNote(data, note));
  return data;
};
