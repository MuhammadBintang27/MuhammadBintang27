import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { EXPERIENCES } from '../../../data/experienceData';
import { BugSticker } from '../Layouts/ThreadStickers';
import { CanBody } from './PaintCan';
import Phase from './Phase';

// Repeatable 0..1 noise, so every drip keeps its length between renders.
const noise = (n) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

const ROWS = EXPERIENCES.length;
const PAINTS = ['#E5301E', '#F0A716']; // taken in turn by each phase
const paintOf = (row) => PAINTS[row % PAINTS.length];
const STOP = 2; // the bug's stop, this many steps into a row

// One path: across a row, down its far side, back across the next. `tops` holds
// where each row starts, plus the bottom edge, measured in steps.
const planTrail = (cols, tops) => {
  const cells = [];
  const drips = [];
  const starts = [];
  EXPERIENCES.forEach((item, i) => {
    const flip = i % 2 === 1;
    const face = flip ? 1 : -1; // the sticker is drawn looking left
    const drop = tops[i + 1] - tops[i];
    const downs = Math.max(2, Math.round(drop));
    starts.push(cells.length);
    for (let c = 0; c < cols; c++) {
      // A lobe every other step; its shoulders meet the next one's.
      if (c % 2 && c < cols - 1) drips.push(cells.length);
      cells.push({
        x: flip ? cols - 1 - c : c,
        y: tops[i],
        face,
        label: c === STOP ? item.year : null,
        // Air bubbles, kept clear of the year
        bubble: c > STOP && noise(cells.length * 3) > 0.62 ? [flip ? -1 : 1, 0] : null,
      });
    }
    // The last run goes one step further, into the puddle.
    for (let r = 1; r < downs + (i === ROWS - 1 ? 1 : 0); r++) cells.push({ x: flip ? 0 : cols - 1, y: tops[i] + (drop * r) / downs, face, bubble: noise(cells.length * 3) > 0.62 ? [0, 1] : null });
  });
  // `share` of each phase's scroll crosses the row, the rest goes down the side.
  const stepAt = (p, share) => {
    const y = p * tops[ROWS];
    const row = Math.max(0, tops.slice(0, ROWS).findLastIndex((top) => top <= y));
    const f = (y - tops[row]) / (tops[row + 1] - tops[row]);
    const end = (starts[row + 1] ?? cells.length) - 1;
    const turn = starts[row] + cols - 1;
    return Math.min(end, Math.round(f < share ? starts[row] + (f / share) * (cols - 1) : turn + ((f - share) / (1 - share)) * (end + 1 - turn)));
  };
  return { cells, drips, starts, turns: starts.map((s) => s + cols - 1), stepAt };
};

// One fat lobe with the same S-curved shoulders as the marquee and Projects pours.
const lobe = (w, l) => `M${-w},0C${-w / 2},0 ${-w / 2},${l} 0,${l}C${w / 2},${l} ${w / 2},0 ${w},0Z`;

// One phase's bar, drawn as the bug crosses the row.
const Bar = ({ pos, from, to, visible, ...stroke }) => {
  const pathLength = useTransform(pos, (v) => Math.max(0, Math.min(1, (v - from) / (to - from))));
  // Hidden until reached: a zero-length round cap would still draw a dot.
  return (
    <g visibility={visible ? 'visible' : 'hidden'}>
      <motion.path {...stroke} fill="none" strokeLinecap="round" style={{ pathLength }} />
    </g>
  );
};

// The shapes below are in steps, measured from the centre of a corner.
const HALF = 0.36; // half the bar's thickness
const FOOT = 0.3; // half the last run's thickness where it meets the puddle

// A run of paint down the side: both edges swell and thin on their own.
// `foot` keeps the end at an even width, to join the puddle cleanly.
const runShape = (length, seed, foot) => {
  const n = Math.max(2, Math.round(length / 0.85));
  const end = length + HALF;
  const half = (k, side) => (k === 0 ? HALF : foot && k > n - 3 ? FOOT : k === n ? 0.24 : 0.25 + noise(seed + k * 7 + side * 31) * 0.17);
  const at = (k) => (end * k) / n;
  let d = `M${-HALF},0`;
  for (let k = 1; k <= n; k++) {
    const mid = (at(k - 1) + at(k)) / 2;
    d += `C${-half(k - 1, 0)},${mid} ${-half(k, 0)},${mid} ${-half(k, 0)},${at(k)}`;
  }
  d += `L${half(n, 1)},${end}`;
  for (let k = n; k > 0; k--) {
    const mid = (at(k - 1) + at(k)) / 2;
    d += `C${half(k, 1)},${mid} ${half(k - 1, 1)},${mid} ${half(k - 1, 1)},${at(k - 1)}`;
  }
  return `${d}Z`;
};
// Rounds off the inside of the corner where the bar turns down.
const SHOULDER = 'M-0.2,0.3L-1,0.35C-0.6,0.36 -0.34,0.5 -0.26,1L0,1L0,0.3Z';
// Where a run lands on the next colour: it pools, with fingers and a drip bleeding into it.
const POOL =
  'M-0.2,-0.9C-0.22,-0.5 -0.36,-0.35 -0.36,0C-0.36,0.2 -0.24,0.33 -0.1,0.36C0.04,0.4 -0.02,0.74 0.13,0.74C0.28,0.74 0.22,0.37 0.42,0.35' +
  'C0.66,0.34 0.86,0.34 0.86,0.21C0.86,0.09 0.66,0.1 0.54,0.05C0.44,0 0.5,-0.06 0.62,-0.07C0.86,-0.08 1.2,-0.06 1.2,-0.2' +
  'C1.2,-0.33 1,-0.36 0.85,-0.36C0.55,-0.37 0.3,-0.45 0.2,-0.9Z';

const POP = 'transition-transform duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)]';

const Run = ({ id, y, top, length, size, color, x, foot }) => {
  // The clip's round end is the wet tip under the bug.
  const height = useTransform(y, (v) => {
    const down = Math.max(0, Math.min(length, v / size - top));
    return 0.6 + down + Math.min(1, down * 2) * HALF;
  });
  return (
    <g transform={`translate(${x} ${(top + 0.5) * size}) scale(${size})`}>
      <clipPath id={id}>
        <motion.rect x={-0.43} y={-0.6} width={0.86} rx={0.4} height={height} />
      </clipPath>
      <path d={runShape(length, top + 1, foot)} fill={color} clipPath={`url(#${id})`} />
    </g>
  );
};

// The tipped can the trail pours out of, drawn around the centre of its first step.
const Pour = ({ size }) => {
  const ref = useRef(null);
  const tipped = useInView(ref, { once: true, amount: 0.6 });
  return (
    <svg ref={ref} viewBox="-0.5 -3.4 3 3.8" className="absolute overflow-visible" style={{ left: 0, top: -2.9 * size, width: 3 * size, height: 3.8 * size }}>
      <path
        d="M0.3,-1.8C-0.15,-1.7 -0.24,-1.25 -0.24,-0.75C-0.24,-0.45 -0.34,-0.3 -0.36,0L0.75,-0.33C0.4,-0.36 0.22,-0.5 0.2,-0.75C0.18,-1 0.3,-1.08 0.5,-1.04Z"
        fill={paintOf(0)}
        className="transition-transform delay-300 duration-500 ease-in"
        style={{ transformOrigin: '0px -1.8px', transform: `scaleY(${tipped ? 1 : 0})` }}
      />
      <g transform="translate(0.19 -1.85)" className="drop-shadow-[0.07px_0.1px_0_rgba(36,26,18,0.2)]">
        <g className="transition-transform duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)]" style={{ transform: `rotate(${tipped ? -110 : -20}deg)` }}>
          <g transform="scale(0.0075) translate(-145 -60)">
            <CanBody color={paintOf(0)} />
            <circle cx="145" cy="194" r="36" fill={paintOf(0)} />
          </g>
        </g>
      </g>
    </svg>
  );
};

// Where the trail ends: the run bends into a puddle that leaves the page on the
// right, rolling off in the same wide wave that closes Projects. `width` is the
// board's, inside its 3% margins.
const SWELL = [[0.18, 1.9], [0.37, 2.35], [0.54, 1.8], [0.73, 2.7], [0.88, 2.1], [1, 2.6]]; // [how far along, depth]
const SWELL_NARROW = [[0.5, 1.9], [1, 2.5]]; // phones: fewer, wider rolls
const Puddle = ({ size, width, open }) => {
  const full = width / 0.94 + 10; // a little over, so no sliver shows at the edge
  const f = (full * 0.03) / size + 0.5; // where the run comes down, in steps
  const end = full / size;
  const wave = (from, y0, to, y1) => `C${(from + to) / 2},${y0} ${(from + to) / 2},${y1} ${to},${y1}`;
  const first = f + 1.1; // the first trough, right under the run
  const swell = [[first, 2.75], ...(end < 9 ? SWELL_NARROW : SWELL).map(([along, y]) => [first + (end - first) * along, y])];
  const crest = f + 2.2;
  // One outline: down the run's left side, along the wave, then back over the top.
  const d =
    `M${f - FOOT},-0.8C${f - FOOT},-0.2 ${f - 0.4},0.3 ${f - 0.4},0.9C${f - 0.4},2 ${f + 0.2},2.75 ${first},2.75` +
    swell.slice(1).map(([x, y], k) => wave(...swell[k], x, y)).join('') +
    `V0.26${wave(end, 0.26, crest + (end - crest) * 0.65, 0.12)}${wave(crest + (end - crest) * 0.65, 0.12, crest + (end - crest) * 0.3, 0.28)}` +
    `${wave(crest + (end - crest) * 0.3, 0.28, crest, 0.14)}C${f + 0.95},0.14 ${f + FOOT},-0.1 ${f + FOOT},-0.8Z`;
  return (
    <svg className="absolute top-full overflow-visible" style={{ left: -full * 0.03, width: full, height: size }} fill={paintOf(ROWS - 1)}>
      {/* Spreads sideways first, then sags */}
      <g transform={`scale(${size})`}>
        <g className="transition-transform duration-1000 ease-out" style={{ transformOrigin: `${f}px 0`, transform: `scaleX(${open ? 1 : 0})` }}>
          <path d={d} className="transition-transform duration-[1600ms] ease-out" style={{ transformOrigin: '0 -0.8px', transform: `scaleY(${open ? 1 : 0.4})` }} />
        </g>
      </g>
      {[0.24, 0.5, 0.69, 0.89].map((at, k) => (
        <g key={at} fill="#F2E1C4" transform={`translate(${full * at} ${size * (0.85 + noise(k + 3) * 0.3)})`}>
          <g className={POP} style={{ transitionDelay: open ? `${800 + k * 120}ms` : '0ms', transform: `scale(${open ? 1 : 0})` }}>
            <circle r={size * (0.08 + noise(k * 9) * 0.07)} />
            {k % 2 === 0 && <circle cx={size * 0.32} cy={size * -0.14} r={size * 0.05} />}
          </g>
        </g>
      ))}
    </svg>
  );
};

// A single stroke of paint that follows the hopping bug and melts behind it.
// `target` is the step to stand on; the spring always settles on a whole step,
// so the bug never hangs in mid-air.
const Trail = ({ cells, size, width, target, onStep, drips, starts, turns }) => {
  const still = useReducedMotion();
  const pos = useSpring(target, { stiffness: 260, damping: 34, mass: 0.6 });
  const [step, setStep] = useState(0);
  const last = cells.length - 1;
  const clampStep = (v) => Math.max(0, Math.min(last, v));
  useMotionValueEvent(pos, 'change', (v) => {
    const s = clampStep(Math.round(v));
    if (s === step) return;
    setStep(s);
    onStep?.(s);
  });
  const at = (axis) => (v) => {
    const c = clampStep(v);
    const a = cells[Math.floor(c)][axis];
    return (a + (cells[Math.ceil(c)][axis] - a) * (c % 1)) * size;
  };
  const x = useTransform(pos, at('x'));
  const y = useTransform(pos, at('y'));
  const hop = useTransform(pos, (v) => (still ? 0 : -Math.abs(Math.sin(Math.PI * v)) * size * 0.45));
  const band = size * 0.72;
  const centre = (c) => [(c.x + 0.5) * size, (c.y + 0.5) * size];
  const rowOf = (i) => starts.findLastIndex((s) => s <= i);
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <svg className="absolute inset-0 h-full w-full overflow-visible">
        {starts.map((from, i) => (
          <Bar
            key={from}
            pos={pos}
            from={from}
            to={turns[i]}
            visible={step >= from}
            stroke={paintOf(i)}
            d={`M${centre(cells[from])}L${centre(cells[turns[i]])}`}
            strokeWidth={band}
          />
        ))}
        {drips.map((i) => (
          <g key={i} transform={`translate(${(cells[i].x + 0.5) * size} ${(cells[i].y + 0.5) * size + band / 2 - 1})`}>
            <path
              d={lobe(size, size * (0.22 + noise(i * 5) * 0.75))}
              fill={paintOf(rowOf(i))}
              className={`origin-top ${POP}`}
              style={{ transform: `scaleY(${i < step ? 1 : 0})` }}
            />
          </g>
        ))}
        {turns.map((turn, i) => {
          const next = starts[i + 1];
          const corner = cells[turn];
          const [cx, cy] = centre(corner);
          const inward = i % 2 ? -1 : 1;
          return (
            <g key={turn} fill={paintOf(i)}>
              <Run id={`paint-run-${i}`} y={y} top={corner.y} length={cells[next ?? last].y - corner.y} size={size} color={paintOf(i)} x={cx} foot={!next} />
              <g transform={`translate(${cx} ${cy}) scale(${size * inward} ${size})`}>
                <path d={SHOULDER} className={POP} style={{ transform: `scale(${step > turn ? 1 : 0})` }} />
              </g>
              {next && (
                <g transform={`translate(${centre(cells[next])}) scale(${-size * inward} ${size})`}>
                  <g className={POP} style={{ transform: `scale(${step > next ? 1 : 0})` }}>
                    <path d={POOL} />
                    <circle cx="1.34" cy="-0.14" r="0.055" />
                    <circle cx="1.03" cy="0.2" r="0.07" />
                    <circle cx="1.2" cy="0.1" r="0.035" />
                  </g>
                </g>
              )}
            </g>
          );
        })}
        {/* Air bubbles: a hole, often with a smaller one trailing it */}
        {cells.map(({ x: cx, y: cy, bubble }, i) => {
          if (!bubble) return null;
          const [dx, dy] = bubble;
          const off = (noise(i * 11) - 0.5) * (dy ? 0.1 : 0.24) * size;
          return (
            <g key={i} transform={`translate(${(cx + 0.5) * size + dy * off} ${(cy + 0.5) * size + dx * off})`}>
              <g
                fill="#F2E1C4"
                className="transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
                style={{ transform: `scale(${i < step ? 1 : 0})` }}
              >
                <circle r={size * (0.07 + noise(i * 7) * 0.08)} />
                {noise(i * 13) > 0.35 && (
                  <circle cx={size * (dx * 0.36 + dy * 0.12)} cy={size * (dy * 0.36 - Math.abs(dx) * 0.12)} r={size * 0.045} />
                )}
              </g>
            </g>
          );
        })}
      </svg>
      <Pour size={size} />
      <Puddle size={size} width={width} open={step === last} />
      {cells.map(({ x: cx, y: cy, label }, i) =>
        label ? (
          <span
            key={i}
            className="absolute flex items-center justify-center font-modak text-[#FFFDF8] transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
            style={{ transform: `scale(${i <= step ? 1 : 0})`, left: cx * size, top: cy * size, width: size, height: size, fontSize: size * 0.42 }}
          >
            {label}
          </span>
        ) : null,
      )}
      <motion.div className="absolute left-0 top-0 z-20" style={{ x, y, width: size, height: size }}>
        <motion.div className="h-full w-full" style={{ y: hop, scaleX: cells[step]?.face ?? 1 }}>
          <BugSticker />
        </motion.div>
      </motion.div>
    </div>
  );
};

const PUDDLE = 3.1; // steps kept free below the board for the puddle and its drips
const ROW_H = 6; // steps per phase on desktop: the trail, its drips, then the job
const WIDE_TOPS = Array.from({ length: ROWS + 1 }, (_, i) => i * ROW_H);

const WideBoard = ({ width }) => {
  const ref = useRef(null);
  const cols = Math.round(width / 100);
  const size = width / cols;
  const plan = useMemo(() => planTrail(cols, WIDE_TOPS), [cols]);
  const [reached, setReached] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 55%', 'end 55%'] });
  const target = useTransform(scrollYProgress, (p) => plan.stepAt(p, 0.5));

  return (
    <div ref={ref} className="relative mx-[3%]" style={{ height: ROWS * ROW_H * size, marginBottom: size * PUDDLE }}>
      <Trail key={cols} cells={plan.cells} drips={plan.drips} size={size} width={width} target={target} starts={plan.starts} turns={plan.turns} onStep={(s) => setReached((r) => Math.max(r, s))} />
      <ol>
        {EXPERIENCES.map((item, i) => {
          const flip = i % 2 === 1;
          const landed = reached >= plan.starts[i] + STOP;
          return (
            <li
              key={item.org}
              className="absolute flex items-center px-[2.4vw]"
              style={{ left: flip ? size : 0, top: (i * ROW_H + 1) * size, width: (cols - 1) * size, height: (ROW_H - 1) * size, paddingTop: size * 0.5 }}
            >
              <motion.div initial={false} animate={landed ? 'in' : 'out'} className="w-full">
                <Phase item={item} index={i} color={paintOf(i)} />
              </motion.div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

// Phones and tablets: the same trail, but the jobs flow normally and the rows
// are read back from where they land.
const NarrowBoard = ({ width }) => {
  const ref = useRef(null);
  const cols = Math.max(6, Math.round(width / 80));
  const size = width / cols;
  const [tops, setTops] = useState(WIDE_TOPS);
  useEffect(() => {
    const list = ref.current;
    const ro = new ResizeObserver(() =>
      setTops([...[...list.children].map((li) => li.offsetTop / size), list.offsetHeight / size]),
    );
    ro.observe(list);
    return () => ro.disconnect();
  }, [size]);
  const plan = useMemo(() => planTrail(cols, tops), [cols, tops]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 55%', 'end 55%'] });
  const target = useTransform(scrollYProgress, (p) => plan.stepAt(p, 0.35));
  return (
    // Phones have no room beside the title, so the pouring can gets its own.
    <div className="relative mx-[3%]" style={{ marginBottom: size * PUDDLE, marginTop: width < 600 ? size * 3 : 0 }}>
      <Trail key={`${cols}-${plan.cells.length}`} cells={plan.cells} drips={plan.drips} size={size} width={width} target={target} starts={plan.starts} turns={plan.turns} />
      <ol ref={ref}>
        {EXPERIENCES.map((item, i) => (
          <li key={item.org} className="pb-8" style={{ paddingTop: size * 2, [i % 2 ? 'paddingLeft' : 'paddingRight']: size * 1.2 }}>
            <motion.div initial="out" whileInView="in" viewport={{ once: true, amount: 0.2 }}>
              <Phase item={item} index={i} color={paintOf(i)} stacked />
            </motion.div>
          </li>
        ))}
      </ol>
    </div>
  );
};

const boardWidth = () => document.documentElement.clientWidth * 0.94;
const PaintBoard = () => {
  const [width, setWidth] = useState(boardWidth);
  useEffect(() => {
    const onResize = () => setWidth(boardWidth());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  const Board = width >= 940 ? WideBoard : NarrowBoard;
  return <Board width={width} />;
};

export default PaintBoard;
