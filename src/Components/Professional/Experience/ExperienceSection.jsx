import { useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { MotionConfig, motion, useInView, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion';
import { FiArrowUpRight } from 'react-icons/fi';
import { EXPERIENCES } from '../../../data/experienceData';
import { PROJECTS } from '../../../data/projectsData';
import { playChordNote, stepSound } from '../../Elements/sound';

const EASE = [0.22, 1, 0.36, 1];

// Same chevron as ScrollLineDivider, as repeating tiles so a strip fits any length.
const chevron = (w, h, path, flow) => ({
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' fill='none' stroke='%23e8e0c2' stroke-width='2'%3E%3Cpath d='${path}'/%3E%3C/svg%3E")`,
  '--flow': flow,
});
const STRIPS = {
  down: { tile: chevron(17, 18, 'M1 4l7.5 7.5L16 4', '0 18px'), clip: (rest) => `inset(0 0 ${rest}% 0)` },
  right: { tile: chevron(18, 17, 'M4 1l7.5 7.5L4 16', '18px 0'), clip: (rest) => `inset(0 ${rest}% 0 0)` },
  left: { tile: chevron(18, 17, 'M14 1L6.5 8.5 14 16', '-18px 0'), clip: (rest) => `inset(0 0 0 ${rest}%)` },
};
const FLOW = 'absolute inset-0 motion-safe:animate-[chevronFlow_1.4s_linear_infinite_var(--play)]';

// A dim strip of chevrons that lights up in its own direction while progress crosses `range`.
const ChevronStrip = ({ dir, progress, range = [0, 1], className }) => {
  const { tile, clip } = STRIPS[dir];
  const clipPath = useTransform(useTransform(progress, range, [100, 0]), clip);
  return (
    <div className={`pointer-events-none absolute ${className}`} aria-hidden="true">
      <div className={`${FLOW} opacity-20`} style={tile} />
      <motion.div className="absolute inset-0" style={{ clipPath }}>
        <div className={FLOW} style={tile} />
      </motion.div>
    </div>
  );
};

// Progress of the 55% screen line through an element. The rail and the frames
// share it, so a frame starts lighting exactly when the rail reaches it.
const useFlowProgress = (ref) => {
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 55%', 'end 55%'] });
  return useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
};

// Climbs through the music's chord as the light runs along a phase, and back down.
const climb = (count) => playChordNote(count, 0, 'tick');
const useFlowSound = (ref, progress) => {
  const seen = useInView(ref);
  const [sound] = useState(() => stepSound(climb, climb));
  useMotionValueEvent(progress, 'change', (v) => sound(Math.round(v * 8), seen));
};

// The rail is the left side; the flow branches over the top, down the right
// and back along the bottom to rejoin it.
const PhaseFrame = ({ children }) => {
  const ref = useRef(null);
  const progress = useFlowProgress(ref);
  useFlowSound(ref, progress);
  return (
    <div ref={ref} className="relative py-10 pl-9 pr-8 sm:py-12 sm:pl-14 sm:pr-12">
      <ChevronStrip dir="right" progress={progress} range={[0, 0.35]} className="left-[18px] right-[20px] top-0 h-[17px]" />
      <ChevronStrip dir="down" progress={progress} range={[0.35, 0.65]} className="inset-y-0 right-0 w-[17px]" />
      <ChevronStrip dir="left" progress={progress} range={[0.65, 1]} className="bottom-0 left-[18px] right-[20px] h-[17px]" />
      {children}
    </div>
  );
};

const REVEAL = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.65, ease: EASE },
};

const Details = ({ item }) => (
  <>
    <p className="font-mono text-xs text-cyan-100/62 sm:text-sm">
      {item.period} · {item.location}
    </p>
    <h3 className="mt-3 text-[clamp(1.6rem,3.6vw,2.9rem)] font-black uppercase leading-[0.98] tracking-tight text-[#e8e0c2]">
      {item.org}
    </h3>
    <p className="mt-2 text-base font-semibold text-amber-300/90 sm:text-lg">{item.role}</p>
    <p className="mt-4 max-w-[54ch] leading-relaxed text-white/62">{item.summary}</p>
    <p className="mt-4 text-sm text-white/50">{item.tags.join(' · ')}</p>

    {item.projects.length > 0 && (
      <div className="mt-5 flex flex-wrap gap-3">
        {item.projects.map((slug) => (
          <Link
            key={slug}
            to={`/projects/${slug}`}
            className="group inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white/75 transition hover:border-cyan-300/60 hover:text-cyan-300"
          >
            {PROJECTS.find((p) => p.slug === slug).title}
            <FiArrowUpRight className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        ))}
      </div>
    )}
  </>
);

// Phone and tablet: one rail down the left, a chevron frame per phase.
const RailList = () => {
  const ref = useRef(null);
  const progress = useFlowProgress(ref);
  return (
    <div ref={ref} className="relative">
      <ChevronStrip dir="down" progress={progress} className="inset-y-0 -left-[3px] w-[17px]" />
      <ol>
        {EXPERIENCES.map((item) => (
          <li key={item.org} className="pb-14 last:pb-0 sm:pb-20">
            <PhaseFrame>
              <motion.div {...REVEAL}>
                <div className="mb-5 flex h-20 w-32 items-center justify-center rounded-xl bg-[#e8e0c2] p-3">
                  <img src={item.logo} alt="" className="h-full w-full object-contain" />
                </div>
                <Details item={item} />
              </motion.div>
            </PhaseFrame>
          </li>
        ))}
      </ol>
    </div>
  );
};

// Desktop: one chevron path snakes across the full width: over a row, down its far side, back over the next.
const SnakeRow = ({ item, index, last }) => {
  const ref = useRef(null);
  const progress = useFlowProgress(ref);
  useFlowSound(ref, progress);
  const flip = index % 2 === 1;
  return (
    <li ref={ref} className="relative flex min-h-[62vh] items-center px-[5.5vw] py-20">
      <ChevronStrip dir={flip ? 'left' : 'right'} progress={progress} range={[0, 0.55]} className="inset-x-[20px] top-0 h-[17px]" />
      <ChevronStrip dir="down" progress={progress} range={[0.55, last ? 0.85 : 1]} className={`inset-y-0 w-[17px] ${flip ? 'left-0' : 'right-0'}`} />
      {last && (
        <ChevronStrip dir={flip ? 'right' : 'left'} progress={progress} range={[0.85, 1]} className="inset-x-[20px] bottom-0 h-[17px]" />
      )}
      <motion.div {...REVEAL} className={`flex w-full items-center gap-[4.5vw] ${flip ? 'flex-row-reverse' : ''}`}>
        <div className="flex aspect-[4/3] w-[25vw] shrink-0 items-center justify-center rounded-[1.1rem] bg-[#e8e0c2]">
          <img src={item.logo} alt="" className="h-[56%] w-[66%] object-contain" />
        </div>
        <div className="min-w-0 flex-1">
          <Details item={item} />
        </div>
        <span aria-hidden="true" className="hidden shrink-0 text-[10.5vw] font-black leading-none tracking-[-0.05em] text-[#e8e0c2]/10 xl:block">
          {item.year}
        </span>
      </motion.div>
    </li>
  );
};
const SnakeLayout = () => (
  <ol className="mx-[3vw]">
    {EXPERIENCES.map((item, i) => (
      <SnakeRow key={item.org} item={item} index={i} last={i === EXPERIENCES.length - 1} />
    ))}
  </ol>
);

const wide = window.matchMedia('(min-width: 1024px)');
const useWide = () =>
  useSyncExternalStore(
    (cb) => {
      wide.addEventListener('change', cb);
      return () => wide.removeEventListener('change', cb);
    },
    () => wide.matches,
  );

const ExperienceSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: '200px' });
  const isWide = useWide();

  return (
    <MotionConfig reducedMotion="user">
      {/* Chevrons pause off-screen, like the divider's */}
      <section
        ref={ref}
        id="experience"
        style={{ '--play': inView ? 'running' : 'paused' }}
        className="relative bg-[linear-gradient(180deg,#101117_0%,#12141b_44%,#0f1014_100%)] py-16 sm:py-24"
      >
        <style>{'@keyframes chevronFlow{to{background-position:var(--flow)}}'}</style>
        <motion.header
          initial={{ opacity: 0, y: 42 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.85, ease: EASE }}
          className="mx-auto mb-14 max-w-6xl px-4 text-center sm:mb-20 sm:px-8"
        >
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-100/62">
            Where I&apos;ve Worked
          </p>
          <h2 className="text-[clamp(2.3rem,7vw,6.2rem)] font-black uppercase leading-[0.9] tracking-[-0.02em] text-[#e8e0c2]">
            Experience
          </h2>
        </motion.header>

        {isWide ? (
          <SnakeLayout />
        ) : (
          <div className="mx-auto max-w-6xl px-4 sm:px-8">
            <RailList />
          </div>
        )}
      </section>
    </MotionConfig>
  );
};

export default ExperienceSection;
