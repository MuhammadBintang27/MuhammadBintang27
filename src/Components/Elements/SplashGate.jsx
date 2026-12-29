import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { holdMusic, isBlocked, setMuted, watchSound } from './sound';

// Mounts `children` behind a still-opaque `Loader`, then lifts the loader
// once the page has settled — reused per version (professional/playful) so
// each one plays its own themed splash instead of a single app-wide loader.
// `preload` (optional) is a lazy route's import() — fetched during the splash so
// the chunk isn't parsed and rendered mid-exit, which made the slide-up stutter.
const Splash = ({ Loader, preload, children }) => {
  const [showApp, setShowApp] = useState(false);
  const [showLoader, setShowLoader] = useState(true);
  const [locked, setLocked] = useState(true); // until the loader's exit has finished
  const { hash } = useLocation();

  useEffect(() => {
    const minimumLoaderDuration = 1200;
    const appMountSettleTime = 450;
    const startTime = performance.now();
    let cancelled = false;
    let timeoutId;
    let exitTimeoutId;

    const finishLoading = () => {
      if (cancelled) return;
      const elapsed = performance.now() - startTime;
      const remainingTime = Math.max(minimumLoaderDuration - elapsed, 0);

      timeoutId = window.setTimeout(() => {
        setShowApp(true);
        exitTimeoutId = window.setTimeout(() => {
          setShowLoader(false);
        }, appMountSettleTime);
      }, remainingTime);
    };

    const pageLoaded =
      document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise((resolve) => window.addEventListener('load', resolve, { once: true }));

    // A failed preload still lifts the splash; lazy() surfaces the error itself.
    Promise.all([pageLoaded, preload?.()]).catch(() => {}).then(finishLoading);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      window.clearTimeout(exitTimeoutId);
    };
  }, [preload]);

  useEffect(() => {
    // On <html>, not <body>: the page's own dialogs reset the body's as they mount
    document.documentElement.style.overflow = locked ? 'hidden' : '';

    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [locked]);

  // Links like /calm#projects (back buttons, nav from other pages) land on the
  // section once the splash lifts, instead of at the top.
  useEffect(() => {
    if (showLoader || !hash) return;
    const el = document.getElementById(hash.slice(1));
    if (!el) return;
    if (window.__lenis) window.__lenis.scrollTo(el, { immediate: true });
    else el.scrollIntoView();
  }, [showLoader, hash]);

  return (
    <>
      {/* Lenis scrolls past overflow: hidden, so it has to be told as well */}
      <div data-lenis-prevent="" className="touch-none">
        <AnimatePresence onExitComplete={() => { setLocked(false); holdMusic(false); }}>{showLoader && <Loader key="splash-loader" />}</AnimatePresence>
      </div>
      {showApp && children}
    </>
  );
};

const WAIT = 8000; // ms, then it goes on in silence: crawlers never click

// Browsers keep a page silent until it is clicked, so where that is still to come
// the splash waits for it. A click anywhere will do: sound.js listens for it.
// `Entry` is that screen; its background matches the splash's first frame.
const SplashGate = ({ Entry, preload, ...splash }) => {
  const blocked = useSyncExternalStore(watchSound, isBlocked);
  const [entered, setEntered] = useState(!blocked);

  // The music comes in once the splash is over. A layout effect, to be ahead of the
  // effect in App that asks for it.
  useLayoutEffect(() => {
    holdMusic(true);
    return () => holdMusic(false);
  }, []);

  useEffect(() => {
    if (!blocked) setEntered(true);
  }, [blocked]);
  useEffect(() => {
    if (entered) return undefined;
    preload?.().catch(() => {}); // Splash asks again and deals with a failure
    const id = window.setTimeout(() => setEntered(true), WAIT);
    return () => window.clearTimeout(id);
  }, [entered, preload]);

  return (
    <>
      {entered && <Splash preload={preload} {...splash} />}
      <AnimatePresence>
        {!entered && (
          <motion.div key="entry" exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="fixed inset-0 z-[10000] cursor-pointer overflow-hidden">
            <Entry onEnter={() => setEntered(true)} onSilent={() => setMuted(true)} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default SplashGate;
