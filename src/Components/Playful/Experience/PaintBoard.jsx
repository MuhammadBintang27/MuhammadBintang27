import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { animate, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { EXPERIENCES } from '../../../data/experienceData';
import { play, stepSound } from '../../Elements/sound';
import { BugSticker } from '../Layouts/ThreadStickers';
import Phase from './Phase';
import PouringCan from './PouringCan';
import { COLUMN, FOOT, INLET, buildRiver, noise, singleRoute, staggeredRoute, staggeredTops } from './river';

const PAINT = '#F0A716'; // one gold spill; the lettering is red
const POP = 'transition-transform duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)]';

// Where the trail ends: the run comes down the page's left edge and floods the
// full width, rolling off in the same wide wave that closes Projects. `width` is the
// board's, inside its 3% margins.
const SWELL = [[0.18, 1.65], [0.36, 2.25], [0.54, 1.6], [0.73, 2.95], [0.89, 1.75], [1, 2.3]]; // [how far along, depth]
const SWELL_NARROW = [[0.5, 1.7], [1, 2.5]]; // phones: fewer, wider rolls
const Puddle = ({ size, width, open }) => {
  const still = useReducedMotion();
  const full = width / 0.94 + 10; // a little over, so no sliver shows at the edge
  const end = full / size;
  const NOSE = 2.4; // length of the rounded front, in steps
  const flow = useMotionValue(0);
  useEffect(() => {
    const run = animate(flow, open ? 1 : 0, { duration: still ? 0 : open ? 2 : 0.7, ease: [0.35, 0, 0.25, 1] });
    return () => run.stop();
  }, [open, still, flow]);

  const outline = useMemo(() => {
    const inner = INLET + FOOT; // the run's right side, which rounds into the puddle's top
    const crest = inner + 2;
    const top = [];
    for (let k = 0; k <= 16; k++) {
      const a = (k / 16) * (Math.PI / 2);
      top.push([inner + 2 * (1 - Math.cos(a)), -1.3 + 1.44 * Math.sin(a)]);
    }
    for (let x = crest + 0.07; x < end + 0.07; x += 0.07) top.push([x, 0.14 + 0.06 * (1 - Math.cos((3 * Math.PI * (x - crest)) / (end - crest)))]);
    const first = INLET + 1.1; // the first trough, right under the run
    const swell = [[-0.2, 2.2], [first, 2.75], ...(end < 9 ? SWELL_NARROW : SWELL).map(([along, y]) => [first + (end - first) * along, y])];
    const bottom = [];
    swell.slice(1).forEach(([x1, y1], k) => {
      const [x0, y0] = swell[k];
      for (let n = 0; n < 32; n++) bottom.push([x0 + ((x1 - x0) * n) / 32, y0 + ((y1 - y0) * (1 - Math.cos((Math.PI * n) / 32))) / 2]);
    });
    bottom.push(swell[swell.length - 1]);
    // The paint as far as `v` (0..1), closing to a round nose at its front
    return (v) => {
      if (v <= 0) return '';
      const front = -0.2 + v * (end + 0.2 + NOSE);
      const upTo = (points) =>
        points
          .filter(([x]) => x < front)
          .map(([x, y]) => {
            const u = Math.min(1, (front - x) / NOSE);
            return `${x.toFixed(3)},${(1 + (y - 1) * Math.sqrt(1 - (1 - u) ** 2)).toFixed(3)}`;
          });
      const tip = front < end ? [`${front.toFixed(3)},1`] : [];
      return `M-0.2,-1.3L${[...upTo(bottom), ...tip, ...upTo(top).reverse()].join('L')}L${inner},-1.3Z`;
    };
  }, [end]);
  const d = useTransform(flow, outline);
  return (
    <svg className="absolute top-full overflow-visible" style={{ left: -full * 0.03, width: full, height: size }} fill={PAINT}>
      <motion.path d={d} transform={`scale(${size})`} />
      {[0.24, 0.5, 0.69, 0.89].map((at, k) => (
        <g key={at} fill="#F2E1C4" transform={`translate(${full * at} ${size * (0.85 + noise(k + 3) * 0.3)})`}>
          <g className={POP} style={{ transitionDelay: open ? `${500 + at * 1300}ms` : '0ms', transform: `scale(${open ? 1 : 0})` }}>
            <circle r={size * (0.08 + noise(k * 9) * 0.07)} />
            {k % 2 === 0 && <circle cx={size * 0.32} cy={size * -0.14} r={size * 0.05} />}
          </g>
        </g>
      ))}
    </svg>
  );
};

// The paint, drawn up to the hopping bug. The spring always settles on a whole
// hop, so the bug never hangs in mid-air.
const River = ({ river, size, width, wide, progress }) => {
  const still = useReducedMotion();
  const target = useTransform(progress, river.hopAt);
  const pos = useSpring(target, { stiffness: 260, damping: 34, mass: 0.6 });
  const [step, setStep] = useState(0);
  const ref = useRef(null);
  const seen = useInView(ref); // jumping past the section must not play the whole walk
  const [walkSound] = useState(() => stepSound('step', 'erase'));
  useMotionValueEvent(pos, 'change', (v) => {
    const next = Math.max(0, Math.min(river.hops, Math.round(v)));
    walkSound(next, seen);
    if (seen && next > step && next === river.hops) play('pour'); // the puddle
    setStep(next);
  });
  const d = useTransform(pos, (v) => river.outline(v * river.hop));
  const x = useTransform(pos, (v) => river.at(v * river.hop).x - size / 2);
  const y = useTransform(pos, (v) => river.at(v * river.hop).y - size / 2);
  const jump = useTransform(pos, (v) => (still ? 0 : -Math.abs(Math.sin(Math.PI * v)) * size * 0.45));
  const passed = (s) => s < step * river.hop;
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0">
      <svg className="absolute inset-0 h-full w-full overflow-visible">
        <motion.path d={d} fill={PAINT} />
        {river.bubbles.map((b) => (
          <g key={b.s} fill="#F2E1C4" transform={`translate(${b.x} ${b.y})`}>
            <g className={POP} style={{ transform: `scale(${passed(b.s) ? 1 : 0})` }}>
              <circle r={b.r} />
              {b.twin && <circle cx={b.twin[0]} cy={b.twin[1]} r={size * 0.04} />}
            </g>
          </g>
        ))}
      </svg>
      <Puddle size={size} width={width} open={step === river.hops} />
      {/* Years: huge in the empty column beside each job, or on the paint where there is none */}
      {river.labels.map((l) => (
        <span
          key={l.item}
          className={`absolute flex items-center justify-center font-modak text-[#E5301E] [paint-order:stroke_fill] ${wide ? '[-webkit-text-stroke:10px_#FFFDF8] drop-shadow-[5px_7px_0_rgba(36,26,18,0.16)]' : '[-webkit-text-stroke:4px_#FFFDF8]'} ${POP}`}
          style={{ transform: `scale(${passed(l.s - 1) ? 1 : 0})`, left: (wide ? width * (l.item % 2 ? 0.18 : 0.82) : l.x) - size / 2, top: l.y - size / 2, width: size, height: size, fontSize: size * (wide ? 1.9 : 0.42) }}
        >
          {EXPERIENCES[l.item].year}
        </span>
      ))}
      <motion.div className="absolute left-0 top-0 z-20" style={{ x, y, width: size, height: size }}>
        <motion.div className="h-full w-full" style={{ y: jump, scaleX: river.faces[step] ?? 1 }}>
          <BugSticker />
        </motion.div>
      </motion.div>
    </div>
  );
};

// Desktop staggers the jobs over two columns, so neighbours overlap in height;
// below that they stack. Either way the river is routed around where they land.
const Board = ({ width }) => {
  const wide = width >= 940;
  const steps = wide ? Math.round(width / 100) : Math.max(6, Math.round(width / 80));
  const size = width / steps;
  // The can stands right of the centred title, smaller where that leaves less room.
  const page = width / 0.94;
  const title = 1.5 * Math.max(51, Math.min(144, page * 0.12)); // half the title's width, from its font size
  const can = Math.min(size, (page / 2 - title - 8) / 2.55);
  const start = width / 2 + title + can * 0.5;
  const ref = useRef(null);
  const list = useRef(null);
  const [boxes, setBoxes] = useState(() => EXPERIENCES.map((_, i) => ({ top: i * 600, height: 360 })));
  useLayoutEffect(() => {
    const items = [...list.current.children];
    const measure = () => setBoxes(items.map((li) => ({ top: li.offsetTop, height: li.offsetHeight })));
    measure();
    const ro = new ResizeObserver(measure);
    items.forEach((li) => ro.observe(li));
    return () => ro.disconnect();
  }, [wide, size]);
  const heights = boxes.map((b) => b.height);
  const tops = wide ? staggeredTops(heights, size) : boxes.map((b) => b.top);
  const key = [...tops, ...heights, width].map(Math.round).join();
  const river = useMemo(() => {
    const route = wide
      ? staggeredRoute(tops, heights, width, size, start)
      : singleRoute(tops, tops[tops.length - 1] + heights[heights.length - 1], width, size, start);
    return buildRiver(route, size, can * 0.36);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` stands for the measured boxes
  }, [key, wide, size]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 55%', 'end 55%'] });
  return (
    <div ref={ref} className="relative mx-[3%]" style={{ height: river.height, marginBottom: size * PUDDLE }}>
      <River key={key} river={river} size={size} width={width} wide={wide} progress={scrollYProgress} />
      <PouringCan size={can} x={start} y={size / 2} color={PAINT} />
      <ol ref={list}>
        {EXPERIENCES.map((item, i) => (
          <li
            key={item.org}
            className={wide ? 'absolute' : 'pb-20'}
            style={
              wide
                ? { top: tops[i], width: `${COLUMN * 100}%`, [i % 2 ? 'right' : 'left']: 0 }
                : { paddingTop: size * 2.9, [i % 2 ? 'paddingLeft' : 'paddingRight']: size * 1.05 }
            }
          >
            <Phase item={item} index={i} />
          </li>
        ))}
      </ol>
    </div>
  );
};

const PUDDLE = 3.1; // steps kept free below the board for the puddle

const boardWidth = () => document.documentElement.clientWidth * 0.94;
const PaintBoard = () => {
  const [width, setWidth] = useState(boardWidth);
  useEffect(() => {
    const onResize = () => setWidth(boardWidth());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return <Board width={width} />;
};

export default PaintBoard;
