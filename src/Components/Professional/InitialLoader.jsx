import { useEffect, useRef } from 'react';
import { usePresence, useReducedMotion } from 'framer-motion';
import heroImage from '../../assets/images/hero/malam.webp';
import StarMark from './StarMark';
import { LID, STAR_HALO } from './ScrollRevealSection/starDive';

const NIGHT = '5,6,10';
// Dark everywhere except the pool of light under the desk lamp.
const LAMPLIGHT = `radial-gradient(ellipse 34% 46% at 68% 66%, rgba(${NIGHT},0) 0%, rgba(${NIGHT},0.25) 35%, rgba(${NIGHT},0.8) 75%, rgba(${NIGHT},0.93) 100%)`;

const LAMP_ON = 3000; // ms, from the first glow to the hero standing free
const SOFT = 'cubic-bezier(0.45, 0, 0.55, 1)';

// Plays on the compositor, so the page mounting underneath cannot make it stutter.
const fade = (el, steps, duration = LAMP_ON) =>
  el.animate(
    steps.map(([opacity, offset]) => ({ opacity, offset, easing: SOFT })),
    { duration, fill: 'forwards' },
  );

// The hero's own room with the light off. The star on the laptop pulses like a
// standby light while the page loads, then the desk lamp warms up, its light
// fills the room and the hero's lettering fades in over it.
const InitialLoader = () => {
  const [present, remove] = usePresence();
  const still = useReducedMotion();
  const rootRef = useRef(null);
  const offRef = useRef(null); // lamp off: covers everything
  const gloomRef = useRef(null); // lamp on, but only its own corner is lit
  const litStarRef = useRef(null);

  useEffect(() => {
    const dusk = fade(offRef.current, [[1, 0], [0.9, 1]], 900);
    return () => dusk.cancel();
  }, []);

  useEffect(() => {
    if (present) return undefined;

    const title = document.querySelector('[data-hero-stage] h1');
    // Links like /calm#projects skip the hero, so the lamp has nothing to light.
    if (still || !title || window.location.hash) {
      const out = fade(rootRef.current, [[1, 0], [0, 1]], 450);
      out.onfinish = remove;
      return () => out.cancel();
    }

    // Every fade starts before the last one ends, so the light never stops moving.
    const runs = [
      fade(offRef.current, [[0.9, 0], [0.62, 0.11], [0.78, 0.21], [0, 0.52], [0, 1]]),
      fade(gloomRef.current, [[1, 0], [1, 0.3], [0, 0.82], [0, 1]]),
      fade(litStarRef.current, [[0, 0], [0, 0.3], [1, 0.62], [1, 1]]),
      fade(rootRef.current, [[1, 0], [1, 0.62], [0, 1]]),
    ];
    title.animate([{ transform: 'translateY(26px)' }, { transform: 'none' }], {
      delay: LAMP_ON * 0.62,
      duration: 1500,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'backwards',
    });
    runs[3].onfinish = remove;
    return () => runs.forEach((run) => run.cancel());
  }, [present, remove, still]);

  return (
    <div
      ref={rootRef}
      data-splash
      className="fixed inset-0 z-[9999] overflow-hidden bg-[#05060a]"
      role="status"
      aria-label="Loading"
    >
      {/* Framed exactly like the hero: cropped on phones, stretched from md up */}
      <div className="absolute left-1/2 top-[50vh] h-[max(100vh,56.28vw)] w-[max(100vw,177.68vh)] -translate-x-1/2 -translate-y-1/2 md:left-0 md:top-0 md:h-screen md:w-full md:translate-x-0 md:translate-y-0">
        <div
          className="absolute inset-0"
          style={{ backgroundImage: `url(${heroImage})`, backgroundSize: '100% 100%' }}
        />
        <div ref={gloomRef} className="absolute inset-0" style={{ background: LAMPLIGHT }} />
        <div ref={offRef} className="absolute inset-0 bg-[#05060a]" />

        <div
          className="absolute aspect-square -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${LID.x * 100}%`, top: `${LID.y * 100}%`, height: `${LID.star * 200}%` }}
        >
          <div className="absolute inset-0 opacity-50">
            <div className="absolute inset-0 animate-pulse">
              <StarMark />
            </div>
          </div>
          <div ref={litStarRef} className="absolute inset-0 opacity-0">
            <div className="absolute -inset-[150%]" style={{ background: STAR_HALO }} />
            <div className="absolute inset-0">
              <StarMark />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InitialLoader;
