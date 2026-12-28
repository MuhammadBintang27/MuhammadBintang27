import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';

// Mounts `children` behind a still-opaque `Loader`, then lifts the loader
// once the page has settled — reused per version (professional/playful) so
// each one plays its own themed splash instead of a single app-wide loader.
// `preload` (optional) is a lazy route's import() — fetched during the splash so
// the chunk isn't parsed and rendered mid-exit, which made the slide-up stutter.
const SplashGate = ({ Loader, preload, children }) => {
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
        <AnimatePresence onExitComplete={() => setLocked(false)}>{showLoader && <Loader key="splash-loader" />}</AnimatePresence>
      </div>
      {showApp && children}
    </>
  );
};

export default SplashGate;
