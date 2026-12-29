import { motion } from 'framer-motion';
import { FiVolume2 } from 'react-icons/fi';
import { BugSticker, CoffeeSticker, DuckSticker, KeycapSticker } from '../Layouts/ThreadStickers';
import { GOLD, tongues } from './ThrownPaint';

const BOUNCE = [0.34, 1.56, 0.64, 1];
const STICKERS = [
  { Sticker: CoffeeSticker, at: 'left-[7%] top-[13%] lg:left-[13%] lg:top-[30%]', turn: -12 },
  { Sticker: KeycapSticker, at: 'right-[7%] top-[11%] lg:right-[14%] lg:top-[26%]', turn: 10 },
  { Sticker: DuckSticker, at: 'left-[9%] bottom-[9%] lg:left-[17%] lg:bottom-[12%]', turn: 8 },
  { Sticker: BugSticker, at: 'right-[8%] bottom-[11%] lg:right-[16%] lg:bottom-[14%]', turn: -8 },
];

// What the visitor sees until the first tap: the paint is already dripping in.
// Everything waits 0.25s, so nothing flashes up where the browser allows sound by itself.
const PlayfulEntry = ({ onEnter, onSilent }) => {
  const [w, deep] = [window.innerWidth, window.innerHeight * 0.2];
  return (
    <div className="relative flex h-full flex-col items-center justify-center bg-[#F2E1C4] px-5 text-center text-[#241A12]">
      <motion.svg
        aria-hidden="true"
        initial={{ y: '-105%' }}
        animate={{ y: 0 }}
        transition={{ delay: 0.25, duration: 1.1, ease: [0.3, 0, 0.2, 1] }}
        viewBox={`0 0 ${w} ${deep}`}
        className="absolute inset-x-0 top-0 h-[20%] w-full overflow-visible"
      >
        <path d={tongues(w, deep, 31)} fill="#D68C0A" transform="translate(6 9)" />
        <path d={tongues(w, deep, 31)} fill={GOLD} />
      </motion.svg>

      {STICKERS.map(({ Sticker, at, turn }, i) => (
        <motion.div
          key={at}
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.4, rotate: turn * 4 }}
          animate={{ opacity: 1, scale: 1, rotate: turn }}
          transition={{ delay: 0.5 + i * 0.1, duration: 0.55, ease: BOUNCE }}
          className={`absolute w-[clamp(4.2rem,11vw,9.5rem)] ${at}`}
        >
          <div className="motion-safe:animate-move-up-down" style={{ animationDuration: `${3 + i * 0.4}s` }}>
            <Sticker />
          </div>
        </motion.div>
      ))}

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.35, duration: 0.6, ease: BOUNCE }}
        className="relative flex flex-col items-center"
      >
        <p className="max-w-[8ch] font-mouse text-[clamp(4.6rem,min(15vw,24vh),12rem)] uppercase leading-[0.86] text-[#E5301E] [-webkit-text-stroke:8px_#FFFDF8] [paint-order:stroke_fill] drop-shadow-[5px_6px_0_rgba(36,26,18,0.18)] lg:[-webkit-text-stroke:14px_#FFFDF8]">
          Make some noise!
        </p>
        <button
          type="button"
          autoFocus
          onClick={onEnter}
          className="mt-7 inline-flex items-center gap-3 rounded-full bg-[#E5301E] px-8 py-3.5 font-mouse text-3xl uppercase tracking-wide text-[#FFFDF8] shadow-[5px_6px_0_rgba(36,26,18,0.2)] transition hover:-rotate-2 hover:scale-105 hover:bg-[#C22112] active:scale-95 sm:text-4xl"
        >
          <FiVolume2 aria-hidden="true" className="h-7 w-7" />
          Tap to enter
        </button>
        {/* data-sound-toggle: keeps sound.js from switching sound on with this click */}
        <button type="button" data-sound-toggle="" onClick={onSilent} className="mt-4 px-4 py-2 font-mouse text-xl tracking-wide text-[#4A3220] underline decoration-[#D68C0A] decoration-2 underline-offset-4 hover:text-[#E5301E]">
          Enter without sound
        </button>
      </motion.div>
    </div>
  );
};

export default PlayfulEntry;
