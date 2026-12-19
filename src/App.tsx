import { lazy, Suspense, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Analytics } from '@vercel/analytics/react';
import { Preloader } from './components/Preloader';
import { StudioCursor } from './components/ui/StudioCursor';
import { ScrollProgress } from './components/ui/ScrollProgress';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Hero } from './sections/Hero';
import { About } from './sections/About';
import { Services } from './sections/Services';
import { Projects } from './sections/Projects';
import { EngineeringLabSection } from './sections/EngineeringLabSection';
import { Skills } from './sections/Skills';
import { Experience } from './sections/Experience';
import { Faq } from './sections/Faq';
import { Contact } from './sections/Contact';
import { RouterProvider, useRouter } from './lib/router';
import { AssistantProvider } from './features/assistant/context/AssistantContext';
import { ServicesIndexPage } from './pages/ServicesIndexPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { WorkIndexPage } from './pages/WorkIndexPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { AboutPage } from './pages/AboutPage';
import { HeavySheet } from './components/ui/HeavySheet';
import { getServiceBySlug } from './data/services';
import { projects } from './data/projects';

const ConnorPrototypeViewer = lazy(
  () => import('./features/assistant/components/ConnorPrototypeViewer'),
);
const ConnorAssistant = lazy(
  () => import('./features/assistant/components/ConnorAssistant'),
);

function HomePage() {
  return (
    <>
      <Hero />
      <HeavySheet zIndexClass="z-10" className="bg-white">
        <About />
      </HeavySheet>
      <HeavySheet zIndexClass="z-20" className="bg-[#060913]">
        <Services />
      </HeavySheet>
      <HeavySheet zIndexClass="z-30" className="bg-white">
        <Projects />
      </HeavySheet>
      <HeavySheet zIndexClass="z-40" className="bg-[#060913]">
        <EngineeringLabSection />
      </HeavySheet>
      <HeavySheet zIndexClass="z-50" className="bg-white">
        <Skills />
      </HeavySheet>
      <HeavySheet zIndexClass="z-[60]" className="bg-[#060913]">
        <Experience />
      </HeavySheet>
      <HeavySheet zIndexClass="z-[70]" className="bg-white">
        <Faq />
      </HeavySheet>
      <HeavySheet zIndexClass="z-[80]" className="bg-[#0b1f66]">
        <Contact />
      </HeavySheet>
      <div className="relative z-[90]">
        <Footer />
      </div>
    </>
  );
}

function RouteView() {
  const { path } = useRouter();

  if (path === '/connor-lab') {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#07111c] flex items-center justify-center font-mono text-xs text-[#32dfff]">
            Initializing Connor Character Lab…
          </div>
        }
      >
        <ConnorPrototypeViewer />
      </Suspense>
    );
  }

  if (path === '/about') return <AboutPage />;
  if (path === '/services') return <ServicesIndexPage />;

  if (path.startsWith('/services/')) {
    const slug = path.slice('/services/'.length);
    const service = getServiceBySlug(slug);
    if (service) return <ServiceDetailPage service={service} />;
    return <ServicesIndexPage />;
  }

  if (path === '/work' || path === '/projects') return <WorkIndexPage />;

  if (path.startsWith('/work/')) {
    const id = path.slice('/work/'.length);
    const project = projects.find((p) => p.id === id);
    if (project) return <ProjectDetailPage project={project} />;
    return <WorkIndexPage />;
  }

  return <HomePage />;
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider>
        <AssistantProvider>
          <div className="min-h-screen bg-[#050811] text-[var(--foreground)]">
            <Preloader />
            <StudioCursor />
            <ScrollProgress />
            <Navbar />
            <main>
              <RouteView />
            </main>
            <FooterInSubpages />
            <PersistentConnorShell />
            <Analytics />
          </div>
        </AssistantProvider>
      </RouterProvider>
    </MotionConfig>
  );
}

function FooterInSubpages() {
  const { path } = useRouter();
  if (path === '/' || path === '/connor-lab') return null;
  return <Footer />;
}

function PersistentConnorShell() {
  const { path } = useRouter();
  const [hydratedIdle, setHydratedIdle] = useState(false);

  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(() => setHydratedIdle(true), { timeout: 1600 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(() => setHydratedIdle(true), 900);
    return () => window.clearTimeout(timer);
  }, []);

  if (!hydratedIdle || path === '/connor-lab') return null;

  return (
    <Suspense fallback={null}>
      <ConnorAssistant />
    </Suspense>
  );
}

export default App;
