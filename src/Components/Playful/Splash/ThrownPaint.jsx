import { memo, useEffect } from 'react';
import { play, playNote } from '../../Elements/sound';

export const GOLD = '#F0A716';
const RED = '#E5301E';
const AMBER = '#D68C0A';
const SHADE = { [RED]: '#B01F15', [GOLD]: AMBER };

// Repeatable 0..1 noise
const noise = (n) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// Where a throw lands, flying at angle `dir`: an uneven puddle with a few long
// fingers, stretched the way it was going, and drops thrown on ahead of it.
const burst = (seed, dir) => {
  const ahead = (a) => 1 + 0.55 * Math.cos(a - dir);
  const arms = Array.from({ length: 13 }, (_, i) => {
    const a = ((i + (noise(seed + i) - 0.5) * 0.9) / 13) * Math.PI * 2;
    return { a, long: (3 + noise(seed * 2 + i) ** 2.4 * 30) * ahead(a), wide: 0.08 + noise(seed * 3 + i) * 0.12 };
  });
  const body = Array.from({ length: 260 }, (_, k) => {
    const a = (k / 260) * Math.PI * 2;
    const r = arms.reduce((sum, arm) => {
      const off = Math.atan2(Math.sin(a - arm.a), Math.cos(a - arm.a)) / arm.wide;
      return sum + arm.long * Math.exp(-off * off);
    }, 24 + 3 * ahead(a) + 1.8 * Math.sin(a * 2 + seed) + 1.2 * Math.sin(a * 5 + seed * 2));
    return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  });
  const drops = Array.from({ length: 20 }, (_, i) => {
    const a = dir + (noise(seed * 5 + i) + noise(seed * 6 + i) - 1) * 2.6; // most of them forward
    const r = (36 + noise(seed * 7 + i) * 26) * ahead(a) ** 0.6;
    return { a: (a * 180) / Math.PI, x: Math.cos(a) * r, y: Math.sin(a) * r, r: 0.6 + noise(seed * 9 + i) ** 2 * 3 };
  });
  return { d: `M${body.join('L')}Z`, drops };
};

// A run of paint: wide where it leaves the blob, thin along the way, heavy at the end
const drip = (w, l) =>
  `M0,0C${w * 0.3},${l * 0.12} ${w * 0.28},${l * 0.3} ${w * 0.28},${l - w * 1.1}C${w * 0.28},${l - w * 0.8} ${w * 0.16},${l - w * 0.65} ${w * 0.16},${l - w * 0.35}A${w * 0.34},${w * 0.35} 0 0 0 ${w * 0.84},${l - w * 0.35}C${w * 0.84},${l - w * 0.65} ${w * 0.72},${l - w * 0.8} ${w * 0.72},${l - w * 1.1}C${w * 0.72},${l * 0.3} ${w * 0.7},${l * 0.12} ${w},0Z`;

// The lower edge of the pour, w wide and at most `deep` long: rounded tongues of
// uneven width and length
export const tongues = (w, deep, seed) => {
  const step = Math.max(55, w / 16);
  let [x, y] = [-step, deep * 0.2];
  let d = `M${x},0V${y}`;
  for (let i = 0; x < w + step; i++) {
    const nx = x + step * (0.6 + noise(seed + i) * 0.7);
    const ny = i % 2 ? deep * (0.05 + noise(seed * 2 + i) * 0.2) : deep * (0.4 + noise(seed * 3 + i) * 0.6);
    const mid = (x + nx) / 2;
    d += `C${mid},${y} ${mid},${ny} ${nx},${ny}`;
    [x, y] = [nx, ny];
  }
  return `${d}V0Z`;
};

const FLIGHT = 0.36;
// Thrown from off screen `from` to x, y (in % of the screen); size in vmax, at in s
const THROWS = [
  { from: [-25, 85], x: 29, y: 45, size: 60, color: RED, at: 0.1 },
  { from: [125, 5], x: 73, y: 54, size: 66, color: GOLD, at: 0.55 },
  { from: [20, 135], x: 54, y: 27, size: 50, color: RED, at: 0.92 },
];
// Then gold is poured over all of it, a darker coat running just ahead
const POUR = { at: 1.45, for: 0.7 };
export const COVERED = (POUR.at + POUR.for) * 1000; // ms until the page is all paint

// Plain CSS keyframes on transform only, so the compositor runs them all.
const KEYFRAMES = `
@keyframes paint-fly { from { transform: translate(var(--fx), var(--fy)) rotate(var(--turn)) scale(1.7) } 99% { opacity: 1 } to { transform: rotate(var(--turn)) scale(0.75); opacity: 0 } }
@keyframes paint-hit { 0% { transform: scale(0) } 40% { transform: scale(0.94) } 100% { transform: scale(1.04) } }
@keyframes paint-spray { from { transform: scale(0) } to { transform: scale(1) } }
@keyframes paint-run { from { transform: translateY(-100%) } to { transform: translateY(0) } }`;
const run = (name, seconds, delay, ease) => ({ animation: `${name} ${seconds}s ${ease} ${delay}s both`, willChange: 'transform' });

const Throw = ({ from, x, y, size, color, at, seed, w, h }) => {
  const [fx, fy] = [((from[0] - x) * w) / 100, ((from[1] - y) * h) / 100];
  const dir = Math.atan2(-fy, -fx);
  const px = (size * Math.max(w, h)) / 100;
  const hit = at + FLIGHT;
  const { d, drops } = burst(seed, dir);
  const flat = { left: -px / 2, top: -px / 2, width: px, height: px };
  const land = { ...flat, ...run('paint-hit', 0.7, hit, 'cubic-bezier(0.1,0.7,0.3,1)') };
  return (
    <div className="absolute h-0 w-0" style={{ left: `${x}%`, top: `${y}%` }}>
      {/* In the air: a heavy head dragging a tail and a few drops */}
      <svg
        viewBox="-75 -25 100 50"
        className="absolute overflow-visible"
        style={{ ...run('paint-fly', FLIGHT, at, 'cubic-bezier(0.4,0.2,0.8,0.7)'), left: -px * 0.3, top: -px * 0.1, width: px * 0.4, height: px * 0.2, transformOrigin: '75% 50%', '--fx': `${fx}px`, '--fy': `${fy}px`, '--turn': `${dir}rad` }}
      >
        <path d="M20,1C20,13 9,17 -3,14C-18,11 -24,5 -40,6C-50,7 -58,3 -70,2C-56,0 -50,-3 -40,-3C-26,-4 -20,-12 -5,-15C9,-17 20,-11 20,1Z" fill={color} />
        <g fill={color}><circle cx="-52" cy="-11" r="3.4" /><circle cx="-34" cy="15" r="2.6" /><circle cx="-69" cy="11" r="1.9" /></g>
      </svg>
      <svg viewBox="-50 -50 100 100" className="absolute overflow-visible" style={land}>
        <path d={d} transform="translate(0.7 1.6)" fill={SHADE[color]} />
      </svg>
      <svg viewBox="-50 -50 100 100" className="absolute overflow-visible" style={{ ...flat, ...run('paint-spray', 0.5, hit, 'cubic-bezier(0.1,0.8,0.3,1)') }}>
        <g fill={color}>
          {drops.map((o) => <ellipse key={o.a} rx={o.r * 1.6} ry={o.r} transform={`translate(${o.x} ${o.y}) rotate(${o.a})`} />)}
        </g>
      </svg>
      {/* Runs down once it has stuck; the end slides out from under the blob */}
      {[-0.15, -0.02, 0.13].map((dx, k) => {
        const wide = px * (0.045 + noise(seed + k) * 0.03);
        const long = px * (0.34 + noise(seed * 4 + k) * 0.36);
        const rim = px * 0.007;
        return (
          <div key={dx} className="absolute overflow-hidden" style={{ left: dx * px - wide / 2, top: px * 0.15, width: wide + rim, height: long + rim }}>
            <svg viewBox={`0 0 ${wide + rim} ${long + rim}`} className="block h-full w-full" style={run('paint-run', 1.3 + k * 0.2, hit + 0.1 + k * 0.05, 'cubic-bezier(0.3,0.3,0.4,1)')}>
              <path d={drip(wide, long)} transform={`translate(${rim} ${rim})`} fill={SHADE[color]} />
              <path d={drip(wide, long)} fill={color} />
            </svg>
          </div>
        );
      })}
      <svg viewBox="-50 -50 100 100" className="absolute overflow-visible" style={land}>
        <path d={d} fill={color} />
        <path d="M-17,-9C-16,-15 -11,-18 -5,-18.5M1,-18.5h0.1" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    </div>
  );
};

const Pour = ({ color, at, seed, w, h }) => {
  const deep = h * 0.4;
  return (
    <svg
      viewBox={`0 0 ${w} ${h + deep}`}
      preserveAspectRatio="none"
      className="absolute left-0 top-0 h-[140%] w-full"
      style={run('paint-run', POUR.for, at, 'cubic-bezier(0.5,0.05,0.6,1)')}
    >
      <rect width={w} height={h + 1} fill={color} />
      <path d={tongues(w, deep, seed)} transform={`translate(0 ${h})`} fill={color} />
    </svg>
  );
};

// Three heavy throws at the bare page, then a pour that covers everything.
const ThrownPaint = memo(() => {
  const [w, h] = [window.innerWidth, window.innerHeight];
  useEffect(() => {
    // Next tick, so StrictMode's double run in dev does not play it all twice
    const id = setTimeout(() => {
      THROWS.forEach(({ from, x, at }, i) => {
        play('whoosh', at, undefined, from[0] < 0 ? -0.7 : from[0] > 100 ? 0.7 : 0); // from its own side
        play('splat', at + FLIGHT, undefined, (x - 50) / 60);
        playNote(-12 + [0, 4, 7][i], at + FLIGHT); // each hit a step higher: C, E, G
      });
      play('pour', POUR.at);
    });
    return () => clearTimeout(id);
  }, []);
  return (
    <>
      <style>{KEYFRAMES}</style>
      {THROWS.map((t, i) => <Throw key={t.at} {...t} seed={i * 17 + 4} w={w} h={h} />)}
      <Pour color={AMBER} at={POUR.at - 0.09} seed={31} w={w} h={h} />
      <Pour color={GOLD} at={POUR.at} seed={58} w={w} h={h} />
    </>
  );
});
ThrownPaint.displayName = 'ThrownPaint';

export default ThrownPaint;
