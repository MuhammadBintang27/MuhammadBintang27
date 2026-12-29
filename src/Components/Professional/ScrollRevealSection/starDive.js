import gsap from 'gsap';
import { playChordNote, stepSound } from '../../Elements/sound';

// One star carries the visitor from the splash to the profile: it is the
// logo on the laptop lid, and on scroll the camera dives into it and it opens onto Home.
export const STAR_LIGHT = 'linear-gradient(160deg, #FFF6DC, #E8D9AE)';
export const STAR_SHADE = 'linear-gradient(160deg, #D9AE5F, #A8772F)';
export const STAR_HALO =
  'radial-gradient(circle, rgba(251,211,130,0.5) 0%, rgba(251,191,90,0.16) 32%, rgba(251,191,90,0) 70%)';
export const STAR_INNER = 0.45; // inner radius of the star, as a share of the outer one
const IMAGE = { w: 1672, h: 941 };
export const LID = { x: 0.495, y: 0.807, star: 0.034 }; // lid centre and logo radius, as shares of the image
const LID_FILLS = 6.6; // zoom at which the lid covers the whole screen
const OPEN_AT = 0.65; // share of the dive after which the star opens

// All in vh of scroll: the dive, the part of it in which the star opens onto Home,
// and how long Home then stays put while the camera backs off from its laptop.
export const diveLength = (isDesktop) => (isDesktop ? 200 : 150);
export const homeHold = (isDesktop) => diveLength(isDesktop) * (1 - OPEN_AT);
export const zoomOutLength = (isDesktop) => (isDesktop ? 120 : 70);

const corner = (cx, cy, r, turn, i) => {
  const a = (i * Math.PI) / 5 - Math.PI / 2 + turn;
  const d = i % 2 ? r * STAR_INNER : r;
  return `${cx + Math.cos(a) * d}px ${cy + Math.sin(a) * d}px`;
};

export const starPoints = (cx, cy, r, turn = 0) =>
  Array.from({ length: 11 }, (_, i) => corner(cx, cy, r, turn, i)).join(', ');

// The shaded half of every point, which is what makes the star look folded.
export const starFacets = (cx, cy, r, turn = 0) =>
  [0, 2, 4, 6, 8]
    .flatMap((i) => [`${cx}px ${cy}px`, corner(cx, cy, r, turn, i), corner(cx, cy, r, turn, i + 1)])
    .join(', ');

// Where the logo sits on a stage of this size. The desktop hero stretches the
// image over the stage, the mobile one crops it like background-size: cover.
const lidStar = (w, h, cover) => {
  const k = Math.max(w / IMAGE.w, h / IMAGE.h);
  const [iw, ih] = cover ? [IMAGE.w * k, IMAGE.h * k] : [w, h];
  return { x: (w - iw) / 2 + iw * LID.x, y: (h - ih) / 2 + ih * LID.y, r: ih * LID.star };
};

// Scroll-scrubbed timeline of the dive, one unit long; each hero adds its own text to it.
// The star opening: a run up the chord
const shine = () => [0, 1, 2, 3, 4].forEach((step) => playChordNote(step, step * 0.07));

export const createStarDive = ({ section, stage, image, star, cover }) => {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state = { zoom: 0, open: 0 };
  const [halo, body] = star.children;
  const [lit, shade] = body.children;
  let w;
  let h;
  let lid;
  let big; // the star's radius once the lid fills the screen
  let cut; // whether the star is already cut at that size

  const measure = () => {
    [w, h] = [stage.offsetWidth, stage.offsetHeight];
    lid = lidStar(w, h, cover);
    big = lid.r * LID_FILLS;
    cut = false;
  };

  const cutStar = (r, turn) => {
    lit.style.clipPath = `polygon(${starPoints(w / 2, h / 2, r, turn)})`;
    shade.style.clipPath = `polygon(${starFacets(w / 2, h / 2, r, turn)})`;
  };

  // Cut once, mid-screen at its biggest, then only moved and scaled: a new
  // clip-path every frame repaints the whole screen, which phones can't keep up with.
  const placeStar = (x, y, r, glow) => {
    if (!cut) cutStar(big, 0);
    cut = true;
    body.style.transform = `translate(${x - w / 2}px, ${y - h / 2}px) scale(${r / big})`;
    halo.style.transform = `translate(${x}px, ${y}px) scale(${(r * 4) / 100})`;
    halo.style.opacity = glow;
  };

  const render = () => {
    const { zoom, open } = state;
    stage.style.visibility = open > 0.999 ? 'hidden' : '';

    if (still) {
      stage.style.opacity = 1 - open;
      placeStar(lid.x, lid.y, lid.r, 1);
      return;
    }

    // Growing by the same factor per step is what reads as an even camera move.
    const scale = LID_FILLS ** zoom;
    const x = gsap.utils.interpolate(lid.x, w / 2, zoom);
    const y = gsap.utils.interpolate(lid.y, h / 2, zoom);
    image.style.transformOrigin = `${lid.x}px ${lid.y}px`;
    image.style.transform = `translate(${x - lid.x}px, ${y - lid.y}px) scale(${scale})`;

    if (open === 0) {
      placeStar(x, y, lid.r * scale, 1 - zoom);
      stage.style.clipPath = '';
      return;
    }

    // Opening: mid-screen by now, and here the shape itself has to change
    const far = (Math.hypot(w, h) / 2 / STAR_INNER) * 1.02; // the hole clears every corner
    const r = big * (far / big) ** open;
    const turn = open * Math.PI * 0.4; // turns by one point as it opens
    body.style.transform = 'none';
    halo.style.opacity = 0;
    cutStar(r, turn);
    cut = false;
    const hole = r * (1 - (1 - open) ** 2);
    stage.style.clipPath = `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${starPoints(w / 2, h / 2, hole, turn)}, 0 0)`;
  };
  const refresh = () => {
    measure();
    render();
  };

  const diveSound = stepSound('drift', 'driftBack');
  const openSound = stepSound(shine, shine);
  refresh();
  return gsap
    .timeline({
      defaults: { ease: 'none' },
      onUpdate: render,
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => `+=${section.offsetHeight - stage.offsetHeight}`,
        scrub: true,
        onRefresh: refresh,
        onUpdate: ({ progress, isActive }) => {
          diveSound(Math.round(progress * 5), isActive);
          openSound(progress > OPEN_AT ? 1 : 0, isActive);
        },
      },
    })
    .to(state, { zoom: 1, duration: OPEN_AT - 0.03, ease: 'sine.inOut' }, 0.03)
    .to(state, { open: 1, duration: 1 - OPEN_AT }, OPEN_AT)
    .to(stage.querySelectorAll('[data-hero-fade]'), { opacity: 0, duration: 0.25 }, 0.05);
};
