import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import heroImage from '../../../assets/images/hero/malam.webp';
import LidStar from './LidStar';
import { createStarDive, diveLength } from './starDive';
import { TITLE_GLYPHS } from './titleGlyphs';

gsap.registerPlugin(ScrollTrigger);

const HeroSection = () => {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const imageBaseRef = useRef(null);
  const greetingRef = useRef(null);
  const titleRef = useRef(null);
  const leftOverlayRef = useRef(null);
  const rightOverlayRef = useRef(null);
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
      })
        .to(greetingRef.current, { opacity: 0, y: -40, duration: 0.14 }, 0.03)
        .to(titleRef.current, { opacity: 0, y: -90, duration: 0.24 }, 0.05)
        .to(leftOverlayRef.current, { x: -120, opacity: 0, duration: 0.22 }, 0.05)
        .to(rightOverlayRef.current, { x: 120, opacity: 0, duration: 0.22 }, 0.05);
    }, sectionRef);

    return () => context.revert();
  }, []);

  return (
    <section ref={sectionRef} id="hero" className="relative w-full" style={{ height: `${100 + diveLength(true)}vh` }}>
      <div
        ref={stageRef}
        data-hero-stage="stretch"
        className="sticky top-0 h-screen min-h-[100svh] w-full overflow-hidden bg-techstack-theme"
      >
        <div data-hero-fade className="pointer-events-none absolute inset-2 z-40 border-2 border-cyan-100/55 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)] sm:inset-4">
          <div className="absolute -left-[2px] -top-[2px] h-8 w-8 border-l-2 border-t-2 border-cyan-100/95 sm:h-10 sm:w-10" />
          <div className="absolute -right-[2px] -top-[2px] h-8 w-8 border-r-2 border-t-2 border-cyan-100/95 sm:h-10 sm:w-10" />
          <div className="absolute -left-[2px] -bottom-[2px] h-8 w-8 border-b-2 border-l-2 border-cyan-100/95 sm:h-10 sm:w-10" />
          <div className="absolute -right-[2px] -bottom-[2px] h-8 w-8 border-b-2 border-r-2 border-cyan-100/95 sm:h-10 sm:w-10" />
          <div className="absolute left-4 right-4 top-[10px] sm:left-8 sm:right-8">
            <div className="absolute left-0 top-0 h-px w-[48%] bg-cyan-100/72" />
            <div className="absolute right-0 top-0 h-px w-[48%] bg-cyan-100/72" />
          </div>
          <div className="absolute left-4 right-4 top-[42px] flex items-center justify-between text-[0.62rem] font-bold uppercase tracking-[0.22em] text-cyan-100/92 sm:left-8 sm:right-8 sm:text-[0.68rem]">
            <span>CREATE</span>
            <span>INSPIRE</span>
          </div>
          <div className="absolute left-4 right-4 top-[58px] sm:left-8 sm:right-8">
            <div className="absolute left-0 top-0 h-px w-[44%] bg-cyan-100/50" />
            <div className="absolute right-0 top-0 h-px w-[44%] bg-cyan-100/50" />
          </div>
          <div className="absolute left-4 right-4 bottom-4 h-px bg-cyan-100/38 sm:left-8 sm:right-8" />
        </div>

        <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_50%_30%,rgba(56,189,248,0.18),transparent_42%),linear-gradient(160deg,#02040b_0%,#020617_48%,#02030a_100%)]" />

        <div className="relative z-20 h-full w-full">
          <div className="relative h-full w-full overflow-hidden border border-cyan-200/20 shadow-[0_36px_90px_rgba(2,6,23,0.62)]">
            <div
              ref={imageBaseRef}
              className="absolute inset-0 z-0 will-change-transform"
              style={{
                backgroundImage: `url(${heroImage})`,
                backgroundSize: '100% 100%',
              }}
            />

            <div
              ref={greetingRef}
              className="pointer-events-none absolute left-1/2 top-[82px] z-30 -translate-x-1/2 select-none"
            >
              <p
                className="text-[1.16rem] font-semibold tracking-[0.11em] text-[#e8e0c2]/88 sm:text-[1.34rem]"
                style={{
                  fontFamily: "'DM Mono','Courier New',monospace",
                }}
              >
                Hola, I&apos;m
              </p>
            </div>

            <div
              ref={titleRef}
              className="pointer-events-none absolute left-1/2 top-[88px] z-30 -translate-x-1/2 select-none"
            >
              <h1
                aria-label="BINTANG"
                className="flex w-[114vw] items-start justify-center whitespace-nowrap"
                style={{
                  color: '#E8E0C2',
                  fontFamily:
                    "'Barlow Condensed','Roboto Condensed','Arial Narrow','Bahnschrift',sans-serif",
                  // Height cap keeps the short middle letters above the face (~39% down the image).
                  fontSize: 'clamp(8rem, min(21.6vw, 57svh - 132px), 22rem)',
                  fontWeight: 900,
                  lineHeight: 0.82,
                  letterSpacing: '-0.012em',
                  WebkitTextStroke: '0.45px rgba(255,240,200,0.18)',
                  textShadow: '0 1px 0 rgba(255,248,220,0.16), 0 10px 24px rgba(0,0,0,0.46)',
                }}
              >
                {TITLE_GLYPHS.map((g, i) => (
                  <span
                    key={`${g.char}-${i}`}
                    className="inline-block"
                    style={{
                      transform: `scale(${g.scaleX},${g.scaleY})`,
                      transformOrigin: 'center top',
                      marginRight: i < TITLE_GLYPHS.length - 1 ? '0.01em' : 0,
                    }}
                  >
                    {g.char}
                  </span>
                ))}
              </h1>
            </div>

            <LidStar ref={starRef} />

            {/* Edge vignette, plus a scrim so the tagline reads over the desk */}
            <div
              data-hero-fade
              className="pointer-events-none absolute inset-0 z-20"
              style={{
                background:
                  'radial-gradient(ellipse 46% 50% at 0% 100%, rgba(8,9,13,0.92) 30%, rgba(8,9,13,0) 100%), radial-gradient(ellipse at center, rgba(0,0,0,0) 50%, rgba(0,0,0,0.5) 100%)',
              }}
            />

            <div
              ref={leftOverlayRef}
              className="pointer-events-none absolute bottom-10 left-8 z-30 sm:bottom-14 sm:left-12"
              style={{ maxWidth: 'min(72vw, 420px)' }}
            >
              <p
                className="mb-3 text-[9px] font-bold uppercase tracking-[0.28em]"
                style={{
                  color: 'rgba(220,210,180,0.55)',
                  fontFamily: "'DM Mono','Courier New',monospace",
                  borderLeft: '2px solid rgba(220,210,180,0.4)',
                  paddingLeft: '8px',
                }}
              >
                Software Engineer | Tech Enthusiast
              </p>

              <p
                className="text-[1.05rem] font-semibold leading-[1.3] sm:text-[1.65rem]"
                style={{
                  color: 'rgba(235,228,208,0.93)',
                  fontFamily: "'Barlow Condensed','Roboto Condensed',sans-serif",
                  letterSpacing: '0.01em',
                }}
              >
                Not an expert, but someone who keeps learning and building.
              </p>

              <div className="pointer-events-auto mt-5 flex items-center gap-4">
                <button
                  type="button"
                  className="group relative overflow-hidden border text-[11px] font-bold uppercase tracking-[0.18em] transition-all duration-300"
                  style={{
                    borderColor: 'rgba(220,210,180,0.4)',
                    color: 'rgba(220,210,180,0.9)',
                    padding: '10px 22px',
                    background: 'rgba(0,0,0,0.45)',
                    fontFamily: "'DM Mono','Courier New',monospace",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(220,210,180,0.92)';
                    e.currentTarget.style.color = '#0a0d0b';
                    e.currentTarget.style.borderColor = 'rgba(220,210,180,0.92)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(0,0,0,0.45)';
                    e.currentTarget.style.color = 'rgba(220,210,180,0.9)';
                    e.currentTarget.style.borderColor = 'rgba(220,210,180,0.4)';
                  }}
                >
                  Learn More
                  <span className="ml-2">&rsaquo;</span>
                </button>

                <span
                  className="hidden sm:inline-block"
                  style={{
                    width: 36,
                    height: 1,
                    background: 'rgba(220,210,180,0.3)',
                    display: 'inline-block',
                  }}
                />
              </div>
            </div>

            <div
              ref={rightOverlayRef}
              className="pointer-events-none absolute bottom-10 right-8 z-30 text-right sm:bottom-14 sm:right-12"
            >
              <div
                style={{
                  border: '1px solid rgba(220,210,180,0.2)',
                  padding: '12px 18px 10px',
                  background: 'rgba(0,0,0,0.38)',
                  backdropFilter: 'blur(4px)',
                }}
              >
                <p
                  className="font-black italic leading-none"
                  style={{
                    fontFamily: "'Barlow Condensed','Roboto Condensed',sans-serif",
                    fontSize: 'clamp(2.4rem, 7vw, 5.5rem)',
                    color: '#E8E0C2',
                    letterSpacing: '0.02em',
                    lineHeight: 1,
                  }}
                >
                  10,000+
                </p>

                <div
                  className="my-2 ml-auto"
                  style={{ width: '100%', height: 1, background: 'rgba(220,210,180,0.22)' }}
                />

                <p
                  className="text-[9px] font-bold uppercase tracking-[0.28em]"
                  style={{
                    color: 'rgba(220,210,180,0.6)',
                    fontFamily: "'DM Mono','Courier New',monospace",
                  }}
                >
                  Hours of Coding
                </p>

                <div className="mt-2 flex items-end justify-end gap-[2px]">
                  {[0.3, 0.5, 0.4, 0.7, 0.6, 0.9, 0.75, 1, 0.85, 0.65, 0.5, 0.4].map(
                    (h, i) => (
                      <div
                        key={i}
                        style={{
                          width: 3,
                          height: `${h * 14}px`,
                          background: `rgba(220,210,180,${h * 0.55})`,
                        }}
                      />
                    ),
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
