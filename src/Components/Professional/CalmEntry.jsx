import { motion } from 'framer-motion';
import { FiVolume2 } from 'react-icons/fi';
import LidScene from './LidScene';
import StarMark from './StarMark';
import { STAR_HALO } from './ScrollRevealSection/starDive';

const EASE = [0.22, 1, 0.36, 1];

// The dark room before the splash: only the star on the laptop glows, right where
// the splash picks it up. Everything waits 0.25s, so nothing flashes up where the
// browser allows sound by itself.
const CalmEntry = ({ onEnter, onSilent }) => (
  <div className="relative h-full bg-[#05060a] text-[#e8e0c2]">
    <LidScene
      star={
        <>
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.9, 0.4, 0.9] }}
            transition={{ delay: 0.25, duration: 6, times: [0, 0.3, 0.65, 1], repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
            className="absolute -inset-[400%]"
            style={{ background: STAR_HALO }}
          />
          <div className="absolute inset-0 opacity-50">
            <StarMark />
          </div>
        </>
      }
    />

    {/* Kept above the star, which sits four fifths of the way down */}
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25, duration: 1.1, ease: EASE }}
      className="relative flex h-[70%] flex-col items-center justify-center px-6 text-center"
    >
      <p
        className="text-[clamp(3.6rem,min(12vw,20vh),10rem)] font-black uppercase leading-[0.84] tracking-[-0.01em]"
        style={{ fontFamily: "'Barlow Condensed','Roboto Condensed','Arial Narrow',sans-serif" }}
      >
        Lights off,
        <br />
        <span className="text-[#d9ae5f]">sound on</span>
      </p>
      <button
        type="button"
        autoFocus
        onClick={onEnter}
        className="mt-8 inline-flex items-center gap-3 rounded-full border border-[#d9ae5f]/60 bg-[#d9ae5f]/10 px-8 py-3.5 text-base font-semibold transition-colors duration-300 hover:bg-[#d9ae5f] hover:text-[#0f1014] sm:text-lg"
      >
        <FiVolume2 aria-hidden="true" />
        Tap to enter
      </button>
      {/* data-sound-toggle: keeps sound.js from switching sound on with this click */}
      <button type="button" data-sound-toggle="" onClick={onSilent} className="mt-3 px-4 py-2 text-sm text-[#e8e0c2]/65 underline decoration-[#d9ae5f]/50 underline-offset-[6px] transition-colors hover:text-[#e8e0c2]">
        Enter without sound
      </button>
    </motion.div>
  </div>
);

export default CalmEntry;
