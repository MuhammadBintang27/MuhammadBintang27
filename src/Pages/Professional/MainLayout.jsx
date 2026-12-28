import { lazy, useEffect, useState } from "react";
import LayoutWeb from "../../Components/Professional/Layouts/Layout";
import Contact from "../../Components/Professional/Contact/Contact";
import HeroSection from "../../Components/Professional/ScrollRevealSection/HeroSection";
import MobileHero from "../../Components/Professional/ScrollRevealSection/MobileHero";
import ExperienceSection from "../../Components/Professional/Experience/ExperienceSection";
import AchievementsSection from "../../Components/Professional/Achievements/AchievementsSection";
import ProjectsSection from "../../Components/Professional/Projects/ProjectsSection";
import { homeHold, zoomOutLength } from "../../Components/Professional/ScrollRevealSection/starDive";
import Home from "./Home";
import LazyMount from "../../Components/Elements/LazyMount";

const TechStack = lazy(() => import("../../Components/TechStack/TechStack"));

const desktopQuery = window.matchMedia("(min-width: 768px)");

const MainLayout = () => {
  const [isDesktop, setIsDesktop] = useState(desktopQuery.matches);

  useEffect(() => {
    const onChange = (e) => setIsDesktop(e.matches);
    desktopQuery.addEventListener("change", onChange);
    return () => desktopQuery.removeEventListener("change", onChange);
  }, []);

  const opening = homeHold(isDesktop);
  const hold = opening + zoomOutLength(isDesktop);

  return (
    <LayoutWeb>
      <main>

        {/* Mount only the hero that fits, so the hidden one's scroll-scrubbed
            timeline doesn't run on every scroll. */}
        <section className="pointer-events-none relative z-10">
          {isDesktop ? <HeroSection /> : <MobileHero />}
        </section>

        {/* Home waits behind the last screen of the hero, held still by `sticky`
            while the star opens and the camera backs off, then scrolls on as usual. */}
        <div className="relative" style={{ marginTop: `-${100 + opening}vh` }}>
          <div id="home" className="absolute" style={{ top: `calc(${hold}vh + 1px)` }} />
          <div className="sticky top-0 z-[1]">
            <Home hold={hold} />
          </div>
          <div style={{ height: `${hold}vh` }} />
        </div>

        <section className="relative -mt-px">
          <ExperienceSection />
        </section>

        <section className="relative -mt-px">
          <AchievementsSection />
        </section>

        <section className="relative -mt-px">
          <ProjectsSection />
        </section>

        <section className="relative -mt-px">
          <LazyMount mountOnIdle fallback={<div className="h-screen bg-[#0f1014]" />}>
            <TechStack />
          </LazyMount>
        </section>

        <Contact />
      </main>
    </LayoutWeb>
  );
};

export default MainLayout;
