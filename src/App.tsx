import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Trees from './pages/Trees';
import TreeProfile from './pages/TreeProfile';
import Assistant from './pages/Assistant';
import Dashboard from './pages/Dashboard';
import NotFound from './pages/NotFound';

// The map pulls in Leaflet, so it loads only when someone opens it.
const MapPage = lazy(() => import('./pages/MapPage'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <Layout>
      <ScrollToTop />
      <Suspense fallback={<div className="wrap band meta">Loading map…</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/:id" element={<ProjectDetail />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/trees" element={<Trees />} />
          <Route path="/trees/:id" element={<TreeProfile />} />
          <Route path="/assistant" element={<Assistant />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}
