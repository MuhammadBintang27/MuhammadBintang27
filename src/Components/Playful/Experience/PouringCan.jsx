import { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';

// Drops thrown up in an arc. `power` is how high they go, in px.
const drop = {
  out: { x: 0, y: 0, scale: 0 },
  in: ({ side, reach, power, delay }) => ({
    x: [0, side * reach * 0.6, side * reach],
    y: [0, -power, power * 0.9],
    scale: [0, 1, 0],
    transition: { duration: 0.9, delay, times: [0, 0.4, 1], ease: ['easeOut', 'easeIn'] },
  }),
};
const DROPS = Array.from({ length: 16 }, (_, i) => ({ side: (i / 15) * 2 - 1, wild: ((i * 7) % 5) / 5 }));

// The tipped can the river pours out of. Its paint lands on the river's first
// point, (x, y). Click it and it squirts.
const PouringCan = ({ size, x, y, color }) => {
  const ref = useRef(null);
  const tipped = useInView(ref, { once: true, amount: 0.6 });
  const [squirts, setSquirts] = useState(0);
  return (
    <motion.button
      ref={ref}
      type="button"
      aria-label="Squirt the paint can"
      onClick={() => setSquirts((n) => n + 1)}
      whileTap={{ scaleX: 1.08, scaleY: 0.9 }}
      className="absolute z-10 cursor-pointer"
      style={{ left: x - 0.5 * size, top: y - 3.4 * size, width: 2.6 * size, height: 2.7 * size }}
    >
      <svg aria-hidden="true" viewBox="-0.5 -3.4 2.6 2.7" className="block h-full w-full overflow-visible">
        <path
          d="M0.3,-1.8C-0.15,-1.7 -0.24,-1.25 -0.24,-0.75C-0.24,-0.45 -0.34,-0.3 -0.36,0L0.36,0C0.34,-0.3 0.2,-0.45 0.2,-0.75C0.18,-1 0.3,-1.08 0.5,-1.04Z"
          fill={color}
          className="transition-transform delay-300 duration-500 ease-in"
          style={{ transformOrigin: '0px -1.8px', transform: `scaleY(${tipped ? 1 : 0})` }}
        />
        <g transform="translate(0.19 -1.85)" className="drop-shadow-[0.07px_0.1px_0_rgba(36,26,18,0.2)]">
          <g className="transition-transform duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)]" style={{ transform: `rotate(${tipped ? -110 : -20}deg)` }}>
            <g transform="scale(0.0075) translate(-145 -60)">
              <path d="M25 60V268C25 312 265 312 265 268V60Z" fill="#EADBC0" stroke="#FFFDF8" strokeWidth="16" strokeLinejoin="round" paintOrder="stroke" />
              <path d="M25 108C60 132 230 132 265 108V250C230 276 60 276 25 250Z" fill="#FFFDF8" />
              <ellipse cx="145" cy="60" rx="120" ry="30" fill="#D8C5A3" stroke="#FFFDF8" strokeWidth="8" />
              <ellipse cx="145" cy="62" rx="106" ry="23" fill={color} />
              <circle cx="145" cy="194" r="36" fill={color} />
            </g>
          </g>
        </g>
      </svg>
      {/* A new key restarts the burst on every click */}
      {squirts > 0 && (
        <motion.span key={squirts} initial="out" animate="in" className="pointer-events-none absolute" style={{ left: '26%', top: '58%' }}>
          {DROPS.map(({ side, wild }) => (
            <motion.span
              key={side}
              variants={drop}
              custom={{ side, reach: size * (1.4 + wild), power: size * (0.8 + wild), delay: wild * 0.06 }}
              className="absolute rounded-full"
              style={{ width: 10 + wild * 16, height: 10 + wild * 16, backgroundColor: color }}
            />
          ))}
        </motion.span>
      )}
    </motion.button>
  );
};

export default PouringCan;
