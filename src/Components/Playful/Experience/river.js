// Geometry for the Experience paint river: a smooth centreline through a list of
// waypoints, and the outline of the paint that has run along it so far.

// Repeatable 0..1 noise, so every drip keeps its shape between renders.
export const noise = (n) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const smooth = (v) => {
  const c = Math.max(0, Math.min(1, v));
  return c * c * (3 - 2 * c);
};

// The river leaves down the page's left edge: INLET steps in from it, and FOOT
// steps to either side, so no gap shows beside the paint.
export const INLET = 0.42;
export const FOOT = 0.45;
const exitX = (width, size) => INLET * size - width * 0.032; // the board starts 3% in

// Two staggered columns: each job starts just below its neighbour's last line.
// The river runs down the middle and swings away from whichever job it passes.
// It ends on the left, so it expects an even count.
export const COLUMN = 0.44; // each column's share of the width
export const staggeredTops = (heights, size) => {
  const tops = [0.8 * size];
  for (let i = 1; i < heights.length; i++) tops.push(tops[i - 1] + heights[i - 1] + 0.5 * size);
  return tops;
};
export const staggeredRoute = (tops, heights, width, size, start) => {
  const n = tops.length;
  const height = tops[n - 1] + heights[n - 1] + 3.3 * size;
  const pts = [{ at: [start, size / 2] }];
  tops.forEach((top, i) => pts.push({ at: [width * (i % 2 ? 0.415 : 0.585), top + heights[i] / 2], label: i }));
  pts.push({ at: [exitX(width, size), height - size * 1.9] }, { at: [exitX(width, size), height + size / 2] });
  return { pts, height };
};

// One column. The river wanders down beside each job and crosses over above the next.
export const singleRoute = (tops, height, width, size, start) => {
  const pts = [{ at: [start, size / 2] }];
  tops.forEach((top, i) => {
    const right = i % 2 === 0;
    const last = i === tops.length - 1;
    const side = right ? width - size / 2 : last ? exitX(width, size) : size / 2;
    const from = top + size * 2.4;
    const to = last ? height - size : tops[i + 1] - size * 0.8;
    const bends = Math.max(1, Math.round((to - from) / (size * 2.2)));
    for (let k = 0; k <= bends; k++) {
      const sway = k === 0 || k === bends ? 0 : size * 0.12 * (k % 2 ? 1 : -1);
      pts.push({ at: [side + sway, from + ((to - from) * k) / bends], ...(k === 0 && { label: i, midway: i > 0 }) });
    }
  });
  pts.push({ at: [exitX(width, size), height + size / 2] });
  return { pts, height };
};

// Joins the waypoints with curves and samples them every few pixels. `mouth` is
// half the width of the paint falling from the can.
export const buildRiver = ({ pts, height }, size, mouth) => {
  let path = [];
  const marks = [];
  pts.forEach((b, i) => {
    if (i === 0) return path.push(b.at);
    const a = pts[i - 1];
    // Every stretch leaves and arrives heading down, so a sidestep is one long S.
    const lead = (b.at[1] - a.at[1]) * 0.6;
    const c1 = [a.at[0], a.at[1] + lead];
    const c2 = [b.at[0], b.at[1] - lead];
    const n = Math.ceil(Math.hypot(b.at[0] - a.at[0], b.at[1] - a.at[1]) / 7);
    for (let k = 1; k <= n; k++) {
      const t = k / n;
      const [p, q, r, u] = [(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3];
      path.push([p * a.at[0] + q * c1[0] + r * c2[0] + u * b.at[0], p * a.at[1] + q * c1[1] + r * c2[1] + u * b.at[1]]);
    }
    if (b.label !== undefined) marks.push({ item: b.label, i: path.length - 1 - (b.midway ? n >> 1 : 0) });
  });
  // Averaging neighbours melts whatever corners are left; the ends stay put.
  const reach = Math.round((size * 0.55) / 7);
  for (let pass = 0; pass < 2; pass++) {
    path = path.map((_, i) => {
      const r = Math.min(reach, i, path.length - 1 - i);
      const near = path.slice(i - r, i + r + 1);
      return [0, 1].map((axis) => near.reduce((sum, q) => sum + q[axis], 0) / near.length);
    });
  }
  let s = 0;
  let effort = 0; // scroll cost: going down costs its height, going sideways a share of it
  const samples = path.map(([x, y], i) => {
    if (i > 0) {
      const [dx, dy] = [x - path[i - 1][0], y - path[i - 1][1]];
      s += Math.hypot(dx, dy);
      effort += Math.abs(dy) + Math.abs(dx) * 0.35;
    }
    return { x, y, s, effort };
  });
  const labels = marks.map(({ item, i }) => ({ item, x: samples[i].x, y: samples[i].y, s: samples[i].s }));

  const length = s;
  const calm = Math.min(size * 8, length - labels[labels.length - 1].s); // the last run is one clean sweep
  samples.forEach((p, i) => {
    const [a, b] = [samples[Math.max(0, i - 1)], samples[Math.min(samples.length - 1, i + 1)]];
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    p.tx = (b.x - a.x) / len;
    p.ty = (b.y - a.y) / len;
    // Pools where it runs level, thins where it falls, and each bank wanders by
    // itself; then it settles to the puddle's inlet.
    const settle = smooth((p.s - length + calm) / (calm * 0.7));
    const d = p.s / size;
    const bank = (k) => {
      const free = size * (0.3 + 0.1 * Math.abs(p.tx) + 0.055 * Math.sin(d * 0.83 + k) + 0.04 * Math.sin(d * 1.57 + k * 2.3));
      return mouth + (free + (FOOT * size - free) * settle - mouth) * smooth(d / 1.3);
    };
    p.near = bank(0.6);
    p.far = bank(3.4);
    // Level stretches sag into drips, one wide lobe per 1.8 steps
    const lobe = p.s / (size * 1.8);
    const hang = size * (0.2 + noise(Math.floor(lobe) * 5 + 1) * 0.35);
    p.sag = hang * Math.sin(Math.PI * (lobe % 1)) ** 2 * smooth((Math.abs(p.tx) - 0.8) / 0.2) * smooth((p.s - size * 0.6) / size) * (1 - smooth((p.s - length + calm) / size));
  });

  const hops = Math.max(1, Math.round(length / size));
  const hop = length / hops;
  const at = (dist) => {
    const d = Math.max(0, Math.min(length, dist));
    let [lo, hi] = [0, samples.length - 1];
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (samples[mid].s <= d) lo = mid;
      else hi = mid;
    }
    const [a, b] = [samples[lo], samples[hi]];
    const f = b.s > a.s ? (d - a.s) / (b.s - a.s) : 0;
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, tx: a.tx, ty: a.ty, near: a.near, far: a.far, i: lo };
  };

  // Which way the bug faces on every hop; it keeps its heading on the way down.
  const faces = [];
  for (let k = 0, face = -1; k <= hops; k++) {
    const { tx } = at(k * hop);
    if (Math.abs(tx) > 0.35) face = tx > 0 ? -1 : 1; // the sticker is drawn looking left
    faces.push(face);
  }

  // Scroll progress (0..1) to the hop to stand on.
  const hopAt = (p) => {
    const want = p * effort;
    const hit = samples.findIndex((q) => q.effort >= want);
    return Math.round((hit < 0 ? length : samples[hit].s) / hop);
  };

  // The paint up to `dist`, with a round wet tip; drips grow once it has passed.
  const outline = (dist) => {
    if (dist <= 1) return '';
    const tip = at(dist);
    const near = [];
    const far = [];
    const edge = ({ x, y, tx, ty, near: a, far: b }, sag) => {
      near.push(`${(x - ty * a).toFixed(1)},${(y + tx * a + (tx > 0 ? sag : 0)).toFixed(1)}`);
      far.push(`${(x + ty * b).toFixed(1)},${(y - tx * b + (tx > 0 ? 0 : sag)).toFixed(1)}`);
    };
    for (let i = 0; i <= tip.i; i++) edge(samples[i], samples[i].sag * smooth((dist - samples[i].s) / (size * 2.5)));
    edge(tip, 0);
    const r = ((tip.near + tip.far) / 2).toFixed(1);
    const start = mouth.toFixed(1);
    return `M${near.join('L')}A${r},${r} 0 0 0 ${far.pop()}L${far.reverse().join('L')}A${start},${start} 0 0 0 ${near[0]}Z`;
  };

  // Air bubbles, kept clear of the years
  const bubbles = [];
  for (let k = 2, d = size * 1.6; d < length - size * 2.4; k++, d += size * (0.7 + noise(k * 3) * 1.1)) {
    if (labels.some((l) => Math.abs(l.s - d) < size * 1.05)) continue;
    const p = at(d);
    const off = (noise(k * 11) - 0.5) * 0.18 * size;
    bubbles.push({ s: d, x: p.x - p.ty * off, y: p.y + p.tx * off, r: size * (0.06 + noise(k * 7) * 0.07), twin: noise(k * 13) > 0.45 ? [p.tx * size * 0.3, p.ty * size * 0.3] : null });
  }

  return { height, length, hop, hops, faces, labels, bubbles, at, hopAt, outline };
};
