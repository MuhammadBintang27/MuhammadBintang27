import { useLayoutEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import heroImage from '../../../assets/images/hero/malam.webp';
import LidStar from './LidStar';
import { createStarDive, diveLength } from './starDive';
import { TITLE_GLYPHS } from './titleGlyphs';

gsap.registerPlugin(ScrollTrigger);

const ease = [0.22, 1, 0.36, 1];

// Phone layout of HeroSection: same dive into the star on the laptop.
const MobileHero = () => {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const greetingRef = useRef(null);
  const titleRef = useRef(null);
  const bottomRef = useRef(null);
  const cueRef = useRef(null);
  const imageBaseRef = useRef(null);
  const starRef = useRef(null);

  useLayoutEffect(() => {
    if (!sectionRef.current || !stageRef.current) {
      return undefined;
    }

    const context = gsap.context(() => {
      createStarDive({
        section: sectionRef.current,
        stage: stageRef.current,
        image: imageBaseRef.current,
        star: starRef.current,
        cover: true,
      })
        .to(cueRef.current, { opacity: 0, duration: 0.1 }, 0.02)
        .to(greetingRef.current, { opacity: 0, y: -24, duration: 0.14 }, 0.03)
        .to(titleRef.current, { opacity: 0, y: -60, duration: 0.24 }, 0.05)
        .to(bottomRef.current, { opacity: 0, y: 70, duration: 0.22 }, 0.05);
    }, sectionRef);

    return () => context.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative w-full" style={{ height: `${100 + diveLength(false)}vh` }}>
      <div
        ref={stageRef}
        data-hero-stage="cover"
        className="sticky top-0 h-screen min-h-[100svh] w-full overflow-hidden bg-techstack-theme"
      >
        {/* Window scene */}
        <div
          ref={imageBaseRef}
          className="absolute inset-0 will-change-transform"
          style={{
            backgroundImage: `url(${heroImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />

        <LidStar ref={starRef} />

        {/* Vignette */}
        <div
          data-hero-fade
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background:
              'linear-gradient(to bottom, rgba(8,9,13,0.4) 0%, rgba(8,9,13,0) 30%, rgba(8,9,13,0) 58%, rgba(8,9,13,0.8) 80%, rgba(8,9,13,0.95) 100%)',
          }}
        />

        {/* Frame — echoes the desktop hero border */}
        <div data-hero-fade className="pointer-events-none absolute inset-2 z-30 border-2 border-cyan-100/55">
          <div className="absolute -left-[2px] -top-[2px] h-7 w-7 border-l-2 border-t-2 border-cyan-100/95" />
          <div className="absolute -right-[2px] -top-[2px] h-7 w-7 border-r-2 border-t-2 border-cyan-100/95" />
          <div className="absolute -bottom-[2px] -left-[2px] h-7 w-7 border-b-2 border-l-2 border-cyan-100/95" />
          <div className="absolute -bottom-[2px] -right-[2px] h-7 w-7 border-b-2 border-r-2 border-cyan-100/95" />
        </div>

        <div data-hero-fade className="pointer-events-none absolute inset-0 z-40">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="absolute left-6 right-6 top-[4.2rem] z-40 flex items-center justify-between text-[0.6rem] font-bold uppercase tracking-[0.22em] text-cyan-100/92"
            style={{ fontFamily: "'DM Mono','Courier New',monospace" }}
          >
            <span>CREATE</span>
            <span>INSPIRE</span>
          </motion.div>
        </div>

        {/* Greeting */}
        <div
          ref={greetingRef}
          className="pointer-events-none absolute left-0 right-0 top-[15%] z-40 select-none text-center"
        >
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.25, ease }}
            className="text-[1.05rem] font-semibold tracking-[0.11em] text-[#e8e0c2]/88"
            style={{ fontFamily: "'DM Mono','Courier New',monospace" }}
          >
            Hola, I&apos;m
          </motion.p>
        </div>

        {/* Title — letter reveal on load, shrinks on scroll */}
        <div
          ref={titleRef}
          className="pointer-events-none absolute left-0 right-0 top-[19.5%] z-40 select-none text-center"
        >
          <h1
            aria-label="BINTANG"
            className="flex items-start justify-center overflow-hidden whitespace-nowrap px-2"
            style={{
              color: '#E8E0C2',
              fontFamily:
                "'Barlow Condensed','Roboto Condensed','Arial Narrow','Bahnschrift',sans-serif",
              fontSize: 'clamp(4.2rem, 19vw, 7.5rem)',
              fontWeight: 900,
              lineHeight: 0.9,
              letterSpacing: '-0.012em',
              textShadow: '0 1px 0 rgba(255,248,220,0.16), 0 10px 24px rgba(0,0,0,0.46)',
            }}
          >
            {TITLE_GLYPHS.map((g, i) => (
              <span key={`${g.char}-${i}`} className="inline-block overflow-hidden">
                <motion.span
                  className="inline-block"
                  initial={{ y: '112%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.7, delay: 0.3 + i * 0.05, ease }}
                  style={{
                    transform: `scale(${g.scaleX},${g.scaleY})`,
                    transformOrigin: 'center top',
                    marginRight: i < TITLE_GLYPHS.length - 1 ? '0.01em' : 0,
                  }}
                >
                  {g.char}
                </motion.span>
              </span>
            ))}
          </h1>
        </div>

        {/* Bottom copy — slides away as the panels sweep in */}
        <motion.div
          ref={bottomRef}
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.75, ease }}
          className="absolute bottom-10 left-6 right-6 z-40"
        >
          <p
            className="mb-3 text-[9px] font-bold uppercase tracking-[0.28em]"
            style={{
              color: 'rgba(220,210,180,0.6)',
              fontFamily: "'DM Mono','Courier New',monospace",
              borderLeft: '2px solid rgba(220,210,180,0.4)',
              paddingLeft: '8px',
            }}
          >
            Software Engineer | Tech Enthusiast
          </p>

          <p
            className="max-w-[26ch] text-[1.35rem] font-semibold leading-[1.25]"
            style={{
              color: 'rgba(235,228,208,0.93)',
              fontFamily: "'Barlow Condensed','Roboto Condensed',sans-serif",
              letterSpacing: '0.01em',
            }}
          >
            Not an expert, but someone who keeps learning and building.
          </p>
        </motion.div>

        {/* Scroll cue — outer div is GSAP's fade target, inner keeps the
            framer pulse loop so the two never write the same property */}
        <div ref={cueRef} className="absolute bottom-3 left-1/2 z-40 -translate-x-1/2">
          <motion.span
            className="block h-2 w-2 rotate-45 border-b-2 border-r-2 border-cyan-100/80"
            animate={{ y: [0, 5, 0], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
      </div>
    </section>
  );
};

export default MobileHero;