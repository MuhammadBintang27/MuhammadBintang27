import { MotionConfig, motion } from 'framer-motion';
import PaintBoard from './PaintBoard';

const PlayfulExperience = () => (
  <MotionConfig reducedMotion="user">
    <section id="experience" className="relative overflow-x-clip bg-[#F2E1C4] pt-16 sm:pt-24">
      <header className="mx-auto mb-14 max-w-6xl px-4 text-center sm:mb-20 sm:px-8">
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.4 }}
          className="mb-3 font-modak text-sm uppercase tracking-[0.28em] text-[#D68C0A]"
        >
          Where I&apos;ve Worked
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 30, scale: 0.9, rotate: -1.5 }}
          whileInView={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.34, 1.56, 0.64, 1] }}
          className="font-mouse text-[clamp(3.2rem,12vw,9rem)] uppercase leading-[0.9] tracking-tight text-[#E5301E] [-webkit-text-stroke:2px_#FFFDF8] [paint-order:stroke_fill] drop-shadow-[5px_6px_0_rgba(36,26,18,0.18)]"
        >
          Experience
        </motion.h2>
      </header>

      <PaintBoard />
    </section>
  </MotionConfig>
);

export default PlayfulExperience;
