import { useState } from 'react';
import { motion } from 'framer-motion';

// Tin, label and open top. 290 wide; the mouth is centred on 145,60.
export const CanBody = ({ color }) => (
  <>
    <path d="M25 60V268C25 312 265 312 265 268V60Z" fill="#EADBC0" stroke="#FFFDF8" strokeWidth="16" strokeLinejoin="round" paintOrder="stroke" />
    <path d="M25 108C60 132 230 132 265 108V250C230 276 60 276 25 250Z" fill="#FFFDF8" />
    <ellipse cx="145" cy="60" rx="120" ry="30" fill="#D8C5A3" stroke="#FFFDF8" strokeWidth="8" />
    <ellipse cx="145" cy="62" rx="106" ry="23" fill={color} />
  </>
);

// Drops thrown up in an arc. `power` is how high they go, in px.
const drop = {
  out: { x: 0, y: 0, scale: 0 },
  in: ({ side, reach, power, delay }) => ({
    x: [0, side * reach * 0.6, side * reach],
    y: [0, -power, power * 0.7],
    scale: [0, 1, 0],
    transition: { duration: 0.85, delay, times: [0, 0.4, 1], ease: ['easeOut', 'easeIn'] },
  }),
};
const Splash = ({ color, count, power, reach, delay = 0, className }) => (
  <span className={`pointer-events-none absolute left-1/2 ${className}`}>
    {Array.from({ length: count }, (_, i) => {
      const spread = (i / (count - 1)) * 2 - 1; // -1 left .. 1 right
      const wild = ((i * 7) % 5) / 5;
      const s = 10 + wild * 16;
      return (
        <motion.span
          key={i}
          variants={drop}
          custom={{ side: spread, reach: reach * (0.7 + wild * 0.5), power: power * (0.5 + wild * 0.6), delay: delay + wild * 0.06 }}
          className="absolute rounded-full"
          style={{ width: s, height: s, left: -s / 2, top: -s / 2, backgroundColor: color }}
        />
      );
    })}
  </span>
);

// Drops in with its parent's `in` variant, splashing as it lands. Click it and it squirts.
const can = {
  out: { opacity: 0, y: -140, rotate: -16 },
  in: (tilt) => ({ opacity: 1, y: 0, rotate: tilt, transition: { type: 'spring', stiffness: 240, damping: 11, opacity: { duration: 0.15 } } }),
};
const PaintCan = ({ logo, name, color, tilt, className }) => {
  const [squirts, setSquirts] = useState(0);
  return (
    <div className={`relative ${className}`}>
      <Splash color={color} count={9} power={70} reach={210} delay={0.2} className="top-[92%]" />
      <motion.button
        type="button"
        aria-label={`Squirt the ${name} paint can`}
        onClick={() => setSquirts((n) => n + 1)}
        variants={can}
        custom={tilt}
        whileHover={{ rotate: -tilt }}
        whileTap={{ scaleY: 0.86, scaleX: 1.08 }}
        className="block w-full origin-bottom cursor-pointer rounded-[2rem]"
      >
        <svg aria-hidden="true" viewBox="0 -20 290 335" className="block w-full overflow-visible drop-shadow-[8px_10px_0_rgba(36,26,18,0.2)]">
          <path d="M38 62C30 -34 260 -34 252 62" fill="none" stroke="#FFFDF8" strokeWidth="15" />
          <path d="M38 62C30 -34 260 -34 252 62" fill="none" stroke="#8F1A12" strokeWidth="6" />
          <CanBody color={color} />
          <path
            d="M27 66C40 92 90 97 145 97C200 97 250 92 263 66L263 112C263 132 243 132 243 112C243 96 228 98 226 108C223 122 206 122 206 106C206 98 100 98 94 106C92 124 76 124 74 106C72 96 60 98 60 116V140C60 158 36 158 36 136C36 100 27 90 27 66Z"
            fill={color}
          />
          <image href={logo} x="62" y="136" width="180" height="112" />
        </svg>
      </motion.button>
      {/* A new key restarts the burst on every click */}
      {squirts > 0 && (
        <motion.div key={squirts} initial="out" animate="in" className="pointer-events-none absolute inset-0 z-10">
          <Splash color={color} count={16} power={170} reach={190} className="top-[24%]" />
        </motion.div>
      )}
    </div>
  );
};

export default PaintCan;
