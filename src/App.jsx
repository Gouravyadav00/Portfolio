import { Suspense, lazy, useEffect, useState } from 'react';
import { Analytics } from '@vercel/analytics/react';
import CustomCursor from './components/CustomCursor.jsx';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import BootSequence from './components/BootSequence.jsx';
import WebLineProgress from './components/WebLineProgress.jsx';
import KonamiEasterEgg from './components/KonamiEasterEgg.jsx';
import MaskWipe from './components/MaskWipe.jsx';
import MissionModeToggle from './components/MissionModeToggle.jsx';
import useSoundEffects from './hooks/useSoundEffects.js';

const ParticleField = lazy(() => import('./components/ParticleField.jsx'));
const About = lazy(() => import('./components/About.jsx'));
const Skills = lazy(() => import('./components/Skills.jsx'));
const Experience = lazy(() => import('./components/Experience.jsx'));
const Projects = lazy(() => import('./components/Projects.jsx'));
const Contact = lazy(() => import('./components/Contact.jsx'));
const Footer = lazy(() => import('./components/Footer.jsx'));

export default function App() {
  const [mouse, setMouse] = useState({ x: -9999, y: -9999 });
  const [revealAll, setRevealAll] = useState(false);
  const [bootDone, setBootDone] = useState(false);
  const sound = useSoundEffects();

  useEffect(() => {
    const handleMove = (e) => setMouse({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mousedown', handleMove);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mousedown', handleMove);
    };
  }, []);

  return (
    <div className="relative min-h-screen text-white">
      {/* Cinematic intro — fades the rest in once it's done */}
      <BootSequence onDone={() => setBootDone(true)} />

      {/* fixed 3D particle field behind everything — lazy so three.js stays off the critical path */}
      {bootDone && (
        <Suspense fallback={null}>
          <ParticleField />
        </Suspense>
      )}

      <CustomCursor mouse={mouse} />

      {/* Scroll progress filament — pointer-none, sits above content */}
      <WebLineProgress />

      {/* Konami listener (renders only its toast) */}
      <KonamiEasterEgg sound={sound} />

      {/* Touch-only floating button to engage Mission Mode (replaces Konami on phones) */}
      <MissionModeToggle />

      <Navbar sound={sound} />

      <main
        className="relative z-10 transition-opacity duration-700"
        style={{ opacity: bootDone ? 1 : 0 }}
      >
        <Hero revealAll={revealAll} setRevealAll={setRevealAll} sound={sound} />
        <Suspense fallback={null}>
          <MaskWipe side="left"><About /></MaskWipe>
          <MaskWipe side="right"><Skills /></MaskWipe>
          <MaskWipe side="left"><Experience /></MaskWipe>
          <MaskWipe side="right"><Projects /></MaskWipe>
          <MaskWipe side="left"><Contact /></MaskWipe>
        </Suspense>
      </main>

      <Suspense fallback={null}><Footer /></Suspense>

      {/* Vercel Web Analytics — only sends events in production deploys */}
      <Analytics />
    </div>
  );
}
