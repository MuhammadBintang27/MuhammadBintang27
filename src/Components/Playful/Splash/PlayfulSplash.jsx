import { useEffect, useRef, useState } from 'react';
import { usePresence, useReducedMotion } from 'framer-motion';
import PlayfulHero from '../Hero/PlayfulHero';
import { play, playNote } from '../../Elements/sound';
import { GLYPHS } from './nameShape';
import ThrownPaint, { COVERED, GOLD, tongues } from './ThrownPaint';

const PHOTO = '/heroplayful.webp';
// The largest oval that fits inside the head, as shares of the photo: the camera
// goes through it.
const HEAD = { x: 0.5, y: 0.42, a: 0.3, b: 0.34 };
const SPARE = 0.04; // a little extra paint on every side
const TOSS = 640; // the cut-out's own flight
const OPEN = 620; // the paint behind the cut-out running off
const FLIGHT = 1400;

// Everything that moves here is a finished picture that the compositor slides or
// scales (element.animate on transform), so the page mounting underneath cannot
// make it stutter.

// Reads where the hero's letters, pictures and captions stand.
const measure = (stage) => {
  const [w, h] = [document.documentElement.clientWidth, window.innerHeight];
  const name = stage.querySelector('.font-mouse');
  const style = getComputedStyle(name);
  const em = parseFloat(style.fontSize);
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = `${em}px "Mouse Memoirs"`;
  const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = ctx.measureText('B');
  const letters = [...name.children].map((span) => {
    const box = span.getBoundingClientRect();
    return [box.left, box.top + (box.height - up - down) / 2 + up]; // origin on the baseline
  });
  const edge = parseFloat(style.webkitTextStrokeWidth);
  const pictures = [...stage.querySelectorAll('img')]
    .filter((i) => i.offsetWidth > 0 && i.naturalWidth > 0)
    .map((img) => {
      const box = img.getBoundingClientRect();
      const { a, b } = new DOMMatrix(getComputedStyle(img).transform);
      const face = img.src.endsWith(PHOTO);
      return { img, box, face, turn: Math.atan2(b, a), wide: img.offsetWidth, high: img.offsetHeight, rim: face ? edge / 2 : 4 };
    });
  const box = pictures.find((p) => p.face)?.box ?? name.getBoundingClientRect(); // a broken photo must not trap the visitor
  // Captions, character by character, so wrapping and spacing come out the same
  const captions = [...stage.querySelectorAll('[data-captions] p')].flatMap((p) => {
    const size = parseFloat(getComputedStyle(p).fontSize);
    const font = `${size}px "Mouse Memoirs"`;
    ctx.font = font;
    const { fontBoundingBoxAscent: rise } = ctx.measureText('B');
    const range = document.createRange();
    return [...p.textContent].map((char, i) => {
      range.setStart(p.firstChild, i);
      range.setEnd(p.firstChild, i + 1);
      const at = range.getBoundingClientRect();
      return { char, font, size, x: at.left, y: at.top + rise };
    });
  });
  return { w, h, em, letters, pictures, captions, box, edge };
};

// Paints the sheet once: gold, white rims, and everything the hero shows cut out.
const paintSheet = (canvas, { w, h, em, letters, pictures, captions, edge }) => {
  const [fullW, fullH] = [w * (1 + 2 * SPARE), h * (1 + 2 * SPARE)];
  const sharp = Math.min(2.5 * window.devicePixelRatio, 4096 / fullW, 4096 / fullH);
  canvas.width = Math.round(fullW * sharp);
  canvas.height = Math.round(fullH * sharp);
  const ctx = canvas.getContext('2d');
  const inPage = () => ctx.setTransform(sharp, 0, 0, sharp, w * SPARE * sharp, h * SPARE * sharp);
  const eachLetter = (draw) =>
    GLYPHS.forEach((d, i) => {
      inPage();
      ctx.translate(...letters[i]);
      ctx.scale(em / 1000, em / 1000);
      draw(new Path2D(d));
    });

  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#FFFDF8';
  ctx.lineWidth = (edge * 1000) / em;
  eachLetter((path) => ctx.stroke(path));
  pictures.forEach(({ img, box, turn, wide, high, rim }) => {
    // The picture's outline in white, drawn all the way round itself
    const outline = document.createElement('canvas');
    outline.width = Math.round(wide * sharp);
    outline.height = Math.round(high * sharp);
    const o = outline.getContext('2d');
    o.drawImage(img, 0, 0, outline.width, outline.height);
    o.globalCompositeOperation = 'source-in';
    o.fillStyle = '#FFFDF8';
    o.fillRect(0, 0, outline.width, outline.height);
    inPage();
    ctx.translate(box.left + box.width / 2, box.top + box.height / 2);
    ctx.rotate(turn);
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      ctx.drawImage(outline, Math.cos(a) * rim - wide / 2, Math.sin(a) * rim - high / 2, wide, high);
    }
  });
  inPage();
  // Captions get one hole around the whole text: a stroke fat enough to close the
  // gaps between letters and lines, so nothing can be read before it opens
  ctx.lineJoin = 'round';
  const outlineCaptions = (rim) =>
    captions.forEach(({ char, font, size, x, y }) => {
      ctx.font = font;
      ctx.lineWidth = size * 0.8 + rim * 2;
      ctx.strokeText(char, x, y);
    });
  outlineCaptions(4);

  ctx.globalCompositeOperation = 'destination-out';
  eachLetter((path) => ctx.fill(path));
  pictures.forEach(({ img, box, turn, wide, high }) => {
    inPage();
    ctx.translate(box.left + box.width / 2, box.top + box.height / 2);
    ctx.rotate(turn);
    ctx.drawImage(img, -wide / 2, -high / 2, wide, high);
  });
  inPage();
  outlineCaptions(0);

  // The sheet's own shadow, falling on whatever is behind the holes
  const shade = document.createElement('canvas');
  shade.width = Math.round(fullW);
  shade.height = Math.round(fullH);
  const s = shade.getContext('2d');
  s.drawImage(canvas, 0, 0, shade.width, shade.height);
  s.globalCompositeOperation = 'source-in';
  s.fillStyle = 'rgba(36,26,18,0.22)';
  s.fillRect(0, 0, shade.width, shade.height);
  ctx.globalCompositeOperation = 'destination-over';
  ctx.drawImage(shade, -w * SPARE + 7, -h * SPARE + 10, fullW, fullH);
};

// The cut-out is thrown in like the paint was: up from the lower left, tumbling,
// a little too close to the eye, then it slaps flat and settles.
const tossFrames = ({ w, h }) => [
  { transform: `translate(${-0.6 * w}px, ${1.2 * h}px) rotate(-42deg) scale(0.4)`, easing: 'cubic-bezier(0.2, 0.6, 0.45, 1)' },
  { transform: 'translate(0, -5%) rotate(5deg) scale(1.2)', offset: 0.5, easing: 'cubic-bezier(0.6, 0, 0.9, 0.6)' },
  { transform: 'translate(0, 0) rotate(0deg) scale(1.03, 0.92)', offset: 0.68, easing: 'ease-out' },
  { transform: 'translate(0, 0) rotate(0deg) scale(0.985, 1.03)', offset: 0.84, easing: 'ease-in-out' },
  { transform: 'translate(0, 0) rotate(0deg) scale(1)' },
];

// The flight into the head: one smooth curve, sampled for the compositor. Zooming
// at an even rate means growing by the same factor, hence the exponent.
const flightPath = ({ w, h, box }) => {
  const [cx, cy] = [box.left + box.width * HEAD.x, box.top + box.height * HEAD.y];
  const near = Math.log(1.5 * Math.hypot(Math.max(cx, w - cx) / (box.width * HEAD.a), Math.max(cy, h - cy) / (box.height * HEAD.b)));
  return {
    origin: `${cx + w * SPARE}px ${cy + h * SPARE}px`,
    frames: Array.from({ length: 91 }, (_, i) => {
      const p = i / 90;
      const eased = p ** 1.6 / (p ** 1.6 + (1 - p) ** 1.6);
      return { transform: `scale(${Math.exp(near * eased)})` };
    }),
  };
};

// Paint is thrown until the page is covered, then a hole is thrown after it: the
// name and the head in front of it, landing exactly where the hero has them. It
// still shows only paint; once it sticks, that paint runs off and opens up the red
// name and the face, and the camera flies through the head into the hero.
const PlayfulSplash = () => {
  const [present, remove] = usePresence();
  const still = useReducedMotion();
  const stage = useRef(null);
  const sheet = useRef(null);
  const hole = useRef(null);
  const paint = useRef(null);
  const backing = useRef(null);
  const path = useRef(null);
  const [throwing, setThrowing] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let live = true;
    let running = [];
    let timer;
    const photos = [...stage.current.querySelectorAll('img')];
    const prepared = Promise.allSettled([document.fonts.load('100px "Mouse Memoirs"'), ...photos.map((img) => img.decode())]).then(() => {
      if (!live) return null;
      const view = measure(stage.current);
      paintSheet(sheet.current, view);
      path.current = flightPath(view);
      sheet.current.style.transformOrigin = path.current.origin;
      return view;
    });
    // The first throw waits for that heavy work, or it would be over before the
    // browser gets to draw it; a slow photo holds it up 1.2 s at most
    const covered = Promise.race([prepared, new Promise((resolve) => setTimeout(resolve, 1200))]).then(() => {
      if (!live) return undefined;
      setThrowing(true);
      return new Promise((resolve) => {
        timer = setTimeout(resolve, still ? 0 : COVERED + 120);
      });
    });
    Promise.all([prepared, covered]).then(([view]) => {
      if (!live) return;
      const time = (ms) => (still ? 0 : ms);
      // The hole starts off screen, so this swap goes from all gold to all gold
      const toss = hole.current.animate(tossFrames(view), { duration: time(TOSS), fill: 'both' });
      const opening = backing.current.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(100%)' }], { duration: time(OPEN), delay: time(TOSS + 60), easing: 'cubic-bezier(0.5, 0, 0.4, 1)', fill: 'both' });
      hole.current.style.visibility = 'visible';
      paint.current.style.display = 'none';
      running = [toss, opening];
      if (!still) {
        play('toss');
        play('slap', (TOSS * 0.68) / 1000); // where tossFrames lands
        playNote(0, (TOSS * 0.68) / 1000); // and the C the throws were climbing to
        play('pour', (TOSS + 60) / 1000);
      }
      // The camera sets off while the last of the paint is still running off
      timer = setTimeout(() => setShown(true), time(TOSS + 60 + OPEN * 0.8));
    });
    return () => {
      live = false;
      clearTimeout(timer);
      running.forEach((a) => a.cancel());
    };
  }, [still]);

  const leaving = !present && shown;
  useEffect(() => {
    if (!leaving) return undefined;
    // A reload may have restored an old scroll position; the holes fit the top
    if (!window.location.hash) window.scrollTo(0, 0);
    // The real hero looks exactly like the stand-in at this moment
    stage.current.style.visibility = 'hidden';
    window.dispatchEvent(new Event('splash-open'));
    if (still) {
      remove();
      return undefined;
    }
    play('zoom');
    [0, 4, 7, 11, 14].forEach((n, i) => playNote(n, 1.02 + i * 0.075)); // Cmaj9, where the music starts
    const flight = sheet.current.animate(path.current.frames, { duration: FLIGHT, fill: 'forwards' });
    flight.onfinish = remove;
    return () => {
      flight.onfinish = null;
      flight.cancel();
    };
  }, [leaving, remove, still]);

  const [w, h] = [window.innerWidth, window.innerHeight];
  return (
    <div data-splash="" role="status" aria-label="Loading" className="fixed inset-0 z-[9999] overflow-hidden">
      {/* The hero itself, frozen, standing in for the real one. `isolate` keeps its
          z-indexes under the paint. */}
      <div ref={stage} aria-hidden="true" className="absolute inset-0 isolate">
        <PlayfulHero still />
      </div>
      {/* Paint filling the holes until they open; its wavy top waits above the screen */}
      <svg ref={backing} aria-hidden="true" viewBox={`0 0 ${w} ${h * 1.2}`} preserveAspectRatio="none" className="absolute -top-[20%] left-0 h-[120%] w-full will-change-transform">
        <rect y={h * 0.2 - 1} width={w} height={h + 1} fill={GOLD} />
        <path d={tongues(w, h * 0.2, 12)} transform={`translate(0 ${h * 0.2}) scale(1 -1)`} fill={GOLD} />
      </svg>
      {/* The sheet with the hole. Plain gold goes on past its edges, since the
          whole of it tumbles with the hole. */}
      <div
        ref={hole}
        aria-hidden="true"
        className="absolute will-change-transform"
        style={{ visibility: 'hidden', left: `${-SPARE * 100}%`, top: `${-SPARE * 100}%`, width: `${(1 + 2 * SPARE) * 100}%`, height: `${(1 + 2 * SPARE) * 100}%` }}
      >
        {['-inset-x-[700%] bottom-[calc(100%-2px)] h-[700%]', '-inset-x-[700%] top-[calc(100%-2px)] h-[700%]', 'inset-y-0 right-[calc(100%-2px)] w-[700%]', 'inset-y-0 left-[calc(100%-2px)] w-[700%]'].map((side) => (
          <div key={side} className={`absolute bg-[#F0A716] ${side}`} />
        ))}
        <canvas ref={sheet} className="absolute inset-0 h-full w-full will-change-transform" />
      </div>
      <div ref={paint} aria-hidden="true" className="absolute inset-0 overflow-hidden bg-[#F2E1C4]">
        {throwing && !still && <ThrownPaint />}
      </div>
    </div>
  );
};

export default PlayfulSplash;
