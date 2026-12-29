import { Suspense, lazy, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import LayoutWeb from "./Components/Professional/Layouts/Layout";
import VersionChooser from "./Pages/VersionChooser";
import MainLayout from "./Pages/Professional/MainLayout";
import InitialLoader from "./Components/Professional/InitialLoader";
import PlayfulSplash from "./Components/Playful/Splash/PlayfulSplash";
import PlayfulEntry from "./Components/Playful/Splash/PlayfulEntry";
import CalmEntry from "./Components/Professional/CalmEntry";
import SplashGate from "./Components/Elements/SplashGate";
import { setMusic } from "./Components/Elements/sound";
import CinematicScrollProvider from "./Components/Elements/CinematicScrollProvider";

const ProjectDetail = lazy(() => import("./Pages/Professional/ProjectDetail"));
const loadPlayfulMainLayout = () => import("./Pages/Playful/PlayfulMainLayout");
const PlayfulMainLayout = lazy(loadPlayfulMainLayout);
const PlayfulProjectDetail = lazy(() => import("./Pages/Playful/PlayfulProjectDetail"));

// 404 Page Component
const NotFound = () => (
  <LayoutWeb>
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-white mb-4">404</h1>
        <p className="text-xl text-gray-300 mb-8">Page Not Found</p>
        <a
          href="/"
          className="px-6 py-3 bg-yellow-400 text-blue-900 rounded-full hover:bg-yellow-300 transition-colors"
        >
          Back to Home
        </a>
      </div>
    </div>
  </LayoutWeb>
);

// Lives above the routes, so the music plays on from page to page
const Music = () => {
  const { pathname } = useLocation();
  const theme = pathname.startsWith("/playful") ? "playful" : /^\/(calm|projects)/.test(pathname) ? "calm" : null;
  useEffect(() => setMusic(theme), [theme]);
  return null;
};

const App = () => (
  <CinematicScrollProvider>
    <Router>
      <Music />
      <Routes>
        <Route path="/" element={<VersionChooser />} />
        <Route
          path="/calm"
          element={
            <SplashGate key="splash-calm" Entry={CalmEntry} Loader={InitialLoader}>
              <MainLayout />
            </SplashGate>
          }
        />
        {/* Legacy route — the "calm" version was previously called "professional" */}
        <Route path="/professional" element={<Navigate to="/calm" replace />} />
        <Route
          path="/projects/:slug"
          element={
            <Suspense fallback={<div className="h-screen bg-[#0f1014]" />}>
              <ProjectDetail />
            </Suspense>
          }
        />
        <Route
          path="/playful"
          element={
            <SplashGate key="splash-playful" Entry={PlayfulEntry} Loader={PlayfulSplash} preload={loadPlayfulMainLayout}>
              <Suspense fallback={<div className="h-screen bg-[#F2E1C4]" />}>
                <PlayfulMainLayout />
              </Suspense>
            </SplashGate>
          }
        />
        <Route
          path="/playful/projects/:slug"
          element={
            <Suspense fallback={<div className="h-screen bg-[#F2E1C4]" />}>
              <PlayfulProjectDetail />
            </Suspense>
          }
        />
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </Router>
  </CinematicScrollProvider>
);

export default App;
