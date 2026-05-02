import { useEffect, useRef, useState } from 'react';

/**
 * Persistent HUD telemetry — fixed corner overlays that animate with cursor / scroll.
 *
 *   ┌────────────────┐                    ┌─────────────────┐
 *   │ TL: cursor xy  │                    │ TR: section tag │
 *   └────────────────┘                    └─────────────────┘
 *
 *   ┌────────────────┐                    ┌─────────────────┐
 *   │ BL: bio-readout│                    │ BR: scroll % +  │
 *   │ (FPS pulse)    │                    │ live frame meter│
 *   └────────────────┘                    └─────────────────┘
 *
 * All four corners are pointer-events: none so they don't block clicks.
 * Updates run inside a single requestAnimationFrame loop via DOM refs to avoid
 * triggering React re-renders 60×/sec.
 */
export default function HUD() {
  const cursorRef = useRef(null);
  const scrollRef = useRef(null);
  const sectionRef = useRef(null);
  const fpsBarRef = useRef(null);
  const heartRef = useRef(null);
  const [section, setSection] = useState('HOME');

  // Track cursor coords directly via ref mutation
  useEffect(() => {
    let mx = 0;
    let my = 0;
    let lastFrame = performance.now();
    let fps = 60;
    let raf;

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
    };

    const tick = (now) => {
      const dt = now - lastFrame;
      lastFrame = now;
      fps = fps * 0.92 + (1000 / dt) * 0.08;

      if (cursorRef.current) {
        cursorRef.current.textContent =
          `X ${String(Math.round(mx)).padStart(4, '0')}  Y ${String(Math.round(my)).padStart(4, '0')}`;
      }

      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const sp = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
      if (scrollRef.current) {
        scrollRef.current.textContent = `SCROLL ${sp.toFixed(1)}%`;
      }

      if (fpsBarRef.current) {
        const w = Math.min(100, fps / 60 * 100);
        fpsBarRef.current.style.width = `${w}%`;
        fpsBarRef.current.style.background =
          fps > 50 ? '#ff003c' : fps > 30 ? '#ffae00' : '#ff3b2f';
      }

      if (heartRef.current) {
        // pulse driven by sin + fps; gives a heartbeat feel
        const t = now * 0.003;
        const beat = 0.7 + 0.3 * Math.abs(Math.sin(t * 2.4));
        heartRef.current.style.transform = `scale(${beat.toFixed(3)})`;
        heartRef.current.style.opacity = (0.6 + beat * 0.4).toFixed(3);
      }

      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove);
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Update active section via IntersectionObserver
  useEffect(() => {
    const ids = ['home', 'about', 'skills', 'experience', 'projects', 'contact'];
    const labels = {
      home: 'HOME',
      about: 'ORIGIN',
      skills: 'ARSENAL',
      experience: 'MISSIONS',
      projects: 'PROJECTS',
      contact: 'CONTACT',
    };

    const observer = new IntersectionObserver(
      (entries) => {
        // Pick the entry closest to the top of the viewport
        let best = null;
        let bestRatio = 0;
        entries.forEach((e) => {
          if (e.isIntersecting && e.intersectionRatio > bestRatio) {
            best = e.target.id;
            bestRatio = e.intersectionRatio;
          }
        });
        if (best && labels[best]) setSection(labels[best]);
      },
      { threshold: [0.25, 0.5, 0.75] }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div
      aria-hidden
      className="fixed inset-0 z-[60] pointer-events-none font-mono text-[10px] uppercase tracking-[0.28em] text-white/55"
    >
      {/* TL — cursor coords */}
      <div className="absolute top-3 left-4 flex items-center gap-2">
        <span className="text-spider-red">▲</span>
        <span ref={cursorRef}>X 0000  Y 0000</span>
      </div>

      {/* TR — current section + status dot */}
      <div className="absolute top-3 right-4 flex items-center gap-2">
        <span className="text-white/40">SECTION</span>
        <span ref={sectionRef} className="text-spider-red font-bold">
          {section}
        </span>
        <span className="w-1.5 h-1.5 rounded-full bg-spider-red animate-pulse" />
      </div>

      {/* BL — bio readout */}
      <div className="absolute bottom-3 left-4 flex items-center gap-3">
        <span ref={heartRef} className="text-spider-red text-base leading-none">♥</span>
        <span>SUBJ_042 · ONLINE</span>
        <span className="hidden md:inline text-white/30">· NEURAL_LINK_OK</span>
      </div>

      {/* BR — scroll % + fps bar */}
      <div className="absolute bottom-3 right-4 flex items-center gap-3">
        <span ref={scrollRef}>SCROLL 0.0%</span>
        <span className="block w-20 h-[3px] bg-white/10 overflow-hidden">
          <span ref={fpsBarRef} className="block h-full bg-spider-red" style={{ width: '100%' }} />
        </span>
      </div>
    </div>
  );
}
