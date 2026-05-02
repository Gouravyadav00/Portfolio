import { useEffect, useRef } from 'react';

/**
 * Right-edge red filament that draws as you scroll, with knot dots at every
 * section anchor. Pure SVG with `stroke-dasharray` for the draw-on effect.
 *
 * Section knots are computed once on mount + whenever the window resizes —
 * we sample each section's offsetTop / scrollHeight ratio and place a glow
 * dot at that fraction of the line.
 */
export default function WebLineProgress() {
  const lineRef = useRef(null);
  const dotsWrapperRef = useRef(null);
  const knotsRef = useRef([]);

  useEffect(() => {
    const ids = ['home', 'about', 'skills', 'experience', 'projects', 'contact'];

    const computeKnots = () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      if (docH <= 0) {
        knotsRef.current = [];
        return;
      }
      knotsRef.current = ids
        .map((id) => {
          const el = document.getElementById(id);
          if (!el) return null;
          const top = el.getBoundingClientRect().top + window.scrollY - 80;
          return Math.max(0, Math.min(1, top / docH));
        })
        .filter((v) => v !== null);

      // Render knot dots
      if (dotsWrapperRef.current) {
        dotsWrapperRef.current.innerHTML = '';
        knotsRef.current.forEach((frac) => {
          const dot = document.createElement('span');
          dot.className =
            'absolute right-[-3px] block w-[7px] h-[7px] rounded-full bg-spider-red shadow-[0_0_8px_rgba(255,0,60,0.8)]';
          dot.style.top = `${(frac * 100).toFixed(2)}%`;
          dotsWrapperRef.current.appendChild(dot);
        });
      }
    };

    const onScroll = () => {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const p = docH > 0 ? Math.max(0, Math.min(1, window.scrollY / docH)) : 0;
      if (lineRef.current) {
        lineRef.current.style.height = `${(p * 100).toFixed(3)}%`;
      }
    };

    computeKnots();
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', computeKnots);

    // Recompute knots once images / fonts have settled
    const settle = setTimeout(computeKnots, 800);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', computeKnots);
      clearTimeout(settle);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="hidden md:block fixed top-0 right-0 h-screen w-2 z-[55] pointer-events-none"
    >
      {/* Track — faint web filament */}
      <div className="absolute top-0 bottom-0 right-[3px] w-[1px] bg-white/8" />

      {/* Filled portion — red filament that grows as we scroll */}
      <div
        ref={lineRef}
        className="absolute top-0 right-[2px] w-[3px] bg-gradient-to-b from-spider-red via-spider-ember to-spider-deep"
        style={{
          height: '0%',
          boxShadow: '0 0 12px rgba(255,0,60,0.7), 0 0 4px rgba(255,0,60,0.9)',
          transition: 'height 80ms linear',
        }}
      />

      {/* Knot dots — one per section */}
      <div ref={dotsWrapperRef} className="absolute inset-0" />
    </div>
  );
}
