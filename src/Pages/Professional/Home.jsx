import { useLayoutEffect, useRef, useState } from 'react';
import { FiFileText } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import MacBookDeck from '../../Components/Professional/Profile/MacBookDeck';
import { PROFILE } from '../../data/profileData';
import { play, playChordNote } from '../../Components/Elements/sound';

gsap.registerPlugin(ScrollTrigger);

const CONDENSED = "'Barlow Condensed','Roboto Condensed','Arial Narrow',sans-serif";
const MONO = "'DM Mono','Courier New',monospace";
const [headline, ...otherRoles] = PROFILE.roles;

// One line of the open file, with its number in the gutter.
const Line = ({ n, className = '', children }) => (
  <div className={`grid-cols-[5cqw_1fr] lg:grid-cols-[4cqw_1fr] ${className || 'grid'}`}>
    <span
      aria-hidden="true"
      className="select-none pt-[0.4cqw] text-[2.4cqw] text-[#e8e0c2]/30 lg:text-[1.3cqw]"
      style={{ fontFamily: MONO }}
    >
      {n}
    </span>
    <div className="min-w-0">{children}</div>
  </div>
);

// Text that can be typed out. Every letter keeps its place from the start, so nothing
// moves while it is typed; screen readers get the plain text.
const Typed = ({ text }) => (
  <>
    <span className="sr-only">{text}</span>
    <span aria-hidden="true" data-typed="">
      {[...text].map((letter, i) => (
        <span key={i}>{letter}</span>
      ))}
    </span>
  </>
);

const CARET = '0.08em 0 0 #d9ae5f';
const SPEED = [12, 30, 120]; // letters per second: headline, other roles, bio

// Goes down at once and comes back up slowly, lit from underneath like the real thing
const pressKey = (key) =>
  key?.animate(
    [
      { transform: 'translateY(9%) scale(0.9)', color: '#fff', boxShadow: '0 0 1.4cqw 0.3cqw rgba(217,174,95,0.85)' },
      { transform: 'none', offset: 1 },
    ],
    { duration: 240, easing: 'ease-out' },
  );

// Types the lines out one after another, a caret on the last letter. Paused, for
// the scroll to start. `laptop` has the keys to press; `inView` says whether anyone
// is there to see and hear it.
const typeOut = (lines, laptop, inView) => {
  const keys = Object.fromEntries([...laptop.querySelectorAll('[data-key]')].map((key) => [key.dataset.key, key]));
  const shown = lines.filter((line) => line.offsetParent); // some only exist from lg up
  let caret;
  let nextKey = 0;
  const moveCaret = (letter) => {
    if (caret) Object.assign(caret.style, { boxShadow: '', animation: '' });
    caret = letter;
    if (caret) caret.style.boxShadow = CARET;
  };
  const timeline = gsap.timeline({
    paused: true,
    onComplete: () => { if (caret) caret.style.animation = 'caret 1s step-end 10'; },
  });
  shown.forEach((line, i) => {
    const letters = [...(line.querySelector('[data-typed]')?.children ?? [])];
    timeline.from(line, { autoAlpha: 0, duration: letters.length ? 0.01 : 0.5 }, i ? '+=0.18' : 0);
    if (!letters.length) return;
    letters.forEach((letter) => { letter.style.visibility = 'hidden'; });
    const typed = { count: 0 };
    let before = 0;
    timeline.to(typed, {
      count: letters.length,
      duration: letters.length / SPEED[i],
      ease: 'none',
      onUpdate: () => {
        const count = Math.round(typed.count);
        if (count === before) return;
        // '' and not 'visible', which would show through a hidden laptop
        for (let k = before; k < count; k++) letters[k].style.visibility = '';
        for (let k = count; k < before; k++) letters[k].style.visibility = 'hidden';
        const deleting = count < before;
        before = count;
        moveCaret(letters[count - 1]);
        const now = performance.now();
        if (now > nextKey && inView()) {
          play('key');
          const letter = letters[count - 1]?.textContent.toUpperCase();
          pressKey(keys[deleting ? 'delete' : letter === ' ' ? 'space' : letter]);
          nextKey = now + 40 + Math.random() * 30; // nobody types like a metronome
        }
      },
    });
  });
  const clear = () => {
    moveCaret(null);
    shown.forEach((line) => line.querySelectorAll('[data-typed] > span').forEach((letter) => { letter.style.visibility = ''; }));
  };
  return { timeline, clear };
};

const Education = () => (
  <div className="mt-3 flex items-center gap-3 lg:mt-[1cqw] lg:gap-[1.1cqw]">
    <img src={PROFILE.education.logo} alt="" className="h-11 w-auto shrink-0 lg:h-[4.6cqw]" />
    <p className="text-[0.9rem] leading-relaxed text-[#e8e0c2]/65 lg:text-[1.5cqw] lg:leading-snug">
      {PROFILE.education.degree}
      <br />
      {PROFILE.education.detail}
    </p>
  </div>
);

const Actions = ({ onOpenCv }) => (
  <div className="flex flex-wrap items-center gap-x-7 gap-y-3 text-sm font-bold lg:gap-x-[2.6cqw] lg:pt-[0.6cqw] lg:text-[1.75cqw]">
    <button
      type="button"
      onPointerEnter={() => playChordNote(0)}
      onClick={onOpenCv}
      className="inline-flex items-center gap-2 rounded-lg bg-[#e8e0c2] px-6 py-3 text-[#0f1014] transition-colors duration-300 hover:bg-[#d9ae5f] lg:rounded-[0.9cqw] lg:px-[2.6cqw] lg:py-[1.3cqw]"
    >
      <FiFileText strokeWidth={2.5} />
      View CV
    </button>
    <a
      href="#contact"
      onPointerEnter={() => playChordNote(2)}
      className="py-3 text-[#e8e0c2]/75 underline decoration-[#d9ae5f]/60 underline-offset-[6px] transition-colors duration-300 hover:text-[#e8e0c2]"
    >
      Find Me
    </a>
  </div>
);

// The hero looks at the back of the laptop and the camera flies through its lid,
// so here we sit in front of it: its screen with the profile open, keyboard below.
// It is always a true-to-shape MacBook, with everything on it in cqw (1% of its
// width). Below lg its screen is too small to read from, so it keeps the photo and
// the headline and the rest of the profile stands underneath.
// `hold` is how long (in vh) the section stays put while the star opens onto the
// screen and the camera backs off until the whole laptop is in view.
// The camera starts close on the headline, in the middle of the view.
const cameraMove = (laptop) =>
  window.matchMedia('(min-width: 1024px)').matches
    ? { near: 2.6, far: 0.75, from: { xPercent: -16, yPercent: 45 } }
    : {
        near: 6,
        far: 1,
        from: { xPercent: -90, yPercent: 60, y: () => window.innerHeight / 2 - laptop.offsetTop - laptop.offsetHeight / 2 },
      };
// Shrinking by the same factor per step is what reads as an even camera move.
const evenZoomOut = (near, far) => (p) => {
  const eased = (1 - Math.cos(Math.PI * p)) / 2;
  return (near - near * (far / near) ** eased) / (near - far);
};

const Home = ({ hold }) => {
  const [cvOpen, setCvOpen] = useState(false);
  const sectionRef = useRef(null);
  const laptopRef = useRef(null);
  const textRef = useRef(null);
  const belowRef = useRef(null);
  const openCv = () => {
    play('open');
    setCvOpen(true);
  };

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const held = (share) => (window.innerHeight * hold * share) / 100;
    const { near, far, from } = cameraMove(laptopRef.current);
    const phone = far === 1;
    // Six times enlarged, it is too much for a phone to paint behind the hero
    // during the first scroll, so it stays out until the star opens onto it.
    const showLaptop = (visible) => {
      if (phone) laptopRef.current.style.visibility = visible ? '' : 'hidden';
    };
    const ctx = gsap.context(() => {
      showLaptop(false);
      gsap
        .timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: () => `+=${held(1)}`,
            scrub: true,
            invalidateOnRefresh: true,
            onEnter: () => showLaptop(true),
            onLeaveBack: () => showLaptop(false),
          },
        })
        .fromTo(
          laptopRef.current,
          { scale: near, ...from },
          { scale: far, xPercent: 0, yPercent: 0, y: 0, duration: 0.92, ease: evenZoomOut(near, far) },
        )
        .to({}, { duration: 0.08 }); // a beat with the whole laptop in view

      // The open file types itself out, and is quickly deleted again on the way back up
      const { timeline: typing, clear } = typeOut([...textRef.current.children], laptopRef.current, () => {
        const { top, bottom } = sectionRef.current.getBoundingClientRect();
        return bottom > 0 && top < window.innerHeight;
      });
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: () => `top top-=${held(0.16)}`,
        end: 'max', // a jump from the menu can land well past the section's own end
        onEnter: () => {
          showLaptop(true); // the same jump skips the trigger above
          typing.timeScale(1).play();
        },
        onLeaveBack: () => typing.timeScale(4).reverse(),
      });

      const reveal = (lines, share) =>
        gsap.from(lines, {
          y: 14,
          autoAlpha: 0,
          duration: 0.9,
          stagger: 0.09,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: () => `top top-=${held(share)}`,
            toggleActions: 'play none none reverse',
          },
        });
      reveal(belowRef.current.children, 0.72); // once the laptop has backed off it
      return clear;
    }, sectionRef);

    return () => ctx.revert();
  }, [hold]);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[linear-gradient(180deg,#0f1014_0%,#101117_100%)] py-16 lg:h-screen lg:py-0"
    >
      <style>{'@keyframes caret{50%{box-shadow:none}}'}</style>
      {/* Lamplight around the laptop, from the same side as in the hero */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_80%_60%,rgba(217,160,80,0.26),transparent_75%)]" />

      <div
        ref={laptopRef}
        className="relative z-10 w-[min(88vw,36rem)] shrink-0 [container-type:inline-size] max-lg:will-change-transform lg:w-[min(142vh,94vw)] motion-reduce:lg:scale-75"
      >
        {/* Lid: thin bezel, notch, 16:10 screen */}
        <div className="flex aspect-[16/10.4] flex-col rounded-t-[2.4cqw] border border-b-0 border-[#8f8f94]/70 bg-[#050506] p-[1cqw]">
          <div className="relative flex flex-1 flex-col overflow-hidden rounded-t-[1.5cqw] bg-[#14151b]">
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-0 h-[2.4cqw] w-[13cqw] -translate-x-1/2 rounded-b-[0.9cqw] bg-[#050506]"
            />
            <div className="flex bg-[#0e0f14] text-[2.6cqw] lg:text-[1.4cqw]" style={{ fontFamily: MONO }}>
              <span className="border-t-2 border-[#d9ae5f] bg-[#14151b] px-[2cqw] py-[1cqw] text-[#e8e0c2]">profile.md</span>
              <button
                type="button"
                onClick={openCv}
                className="border-t-2 border-transparent px-[2cqw] py-[1cqw] text-[#e8e0c2]/60 transition-colors duration-300 hover:text-[#e8e0c2]"
              >
                CV.pdf
              </button>
            </div>

            <div className="flex flex-1">
              <div className="flex w-[33cqw] shrink-0 flex-col justify-center gap-[1.8cqw] border-r border-[#e8e0c2]/10 p-[2cqw] lg:w-[27cqw]">
                <img
                  src={PROFILE.profileImage}
                  alt={PROFILE.name}
                  className="aspect-[800/840] w-full rounded-[1cqw] bg-[linear-gradient(200deg,#5a4526,#1d1b1f_75%)] object-cover object-top px-[0.6cqw] pt-[1.2cqw]"
                />
                <div className="hidden lg:block">
                  <p className="text-[1.9cqw] font-semibold leading-snug text-[#e8e0c2]">{PROFILE.name}</p>
                  <Education />
                </div>
              </div>

              <div
                ref={textRef}
                className="flex flex-1 flex-col justify-center gap-[2cqw] pl-[2cqw] pr-[2cqw] lg:pr-[4cqw]"
              >
                <Line n={1}>
                  <h2
                    className="text-balance text-[10.5cqw] font-black uppercase leading-[0.88] text-[#e8e0c2] lg:text-[11cqw]"
                    style={{ fontFamily: CONDENSED }}
                  >
                    <span aria-hidden="true" className="text-[#d9ae5f]"># </span>
                    <Typed text={headline} />
                  </h2>
                </Line>
                <Line n={2}>
                  <p
                    className="text-[4.4cqw] font-semibold leading-snug text-[#d9ae5f] lg:text-[2.9cqw]"
                    style={{ fontFamily: CONDENSED }}
                  >
                    <Typed text={otherRoles.join(', ')} />
                  </p>
                </Line>
                <Line n={3} className="hidden lg:grid">
                  <p className="text-[1.9cqw] leading-normal text-[#e8e0c2]/75"><Typed text={PROFILE.bio} /></p>
                </Line>
                <Line n={4} className="hidden lg:grid">
                  <Actions onOpenCv={openCv} />
                </Line>
              </div>
            </div>
          </div>
        </div>
        {/* Hinge */}
        <div aria-hidden="true" className="h-[0.7cqw] bg-[#030304]" />
        <MacBookDeck />
      </div>

      {/* The rest of the profile, where the laptop's screen is too small for it */}
      <div ref={belowRef} className="relative mt-10 w-[min(88vw,36rem)] space-y-5 lg:hidden">
        <div>
          <p className="text-[1.15rem] font-semibold leading-snug text-[#e8e0c2]">{PROFILE.name}</p>
          <Education />
        </div>
        <p className="leading-relaxed text-[#e8e0c2]/75">{PROFILE.bio}</p>
        <Actions onOpenCv={openCv} />
      </div>

      {/* CV Modal */}
      <AnimatePresence>
        {cvOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCvOpen(false)}
          >
            <motion.div
              className="relative flex h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#12141b]"
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal header */}
              <div className="flex shrink-0 items-center justify-between border-b border-white/8 px-5 py-3.5">
                <p className="text-[0.78rem] font-semibold uppercase tracking-widest text-white/50">
                  Curriculum Vitae
                </p>
                <div className="flex items-center gap-2">
                  <a
                    href={PROFILE.cvPath}
                    download
                    className="rounded-lg border border-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/60 transition hover:border-white/25 hover:text-white"
                  >
                    Download
                  </a>
                  <button
                    onClick={() => setCvOpen(false)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg text-white/40 transition hover:bg-white/8 hover:text-white"
                    aria-label="Close"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* PDF viewer */}
              <iframe
                src={PROFILE.cvPath}
                title="Muhammad Bintang CV"
                className="h-full w-full flex-1"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Home;
