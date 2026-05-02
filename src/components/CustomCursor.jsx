import { useEffect, useRef, useState } from 'react';

/**
 * Red flashlight cursor with a trailing tail-light effect.
 *
 * - The bright "core" dot tracks the actual mouse position 1:1.
 * - A larger, slower halo lerps toward the mouse, producing a tail-light streak.
 * - A pool of fading trail dots stamps a brief light path behind the cursor.
 * - Native cursor is hidden globally via `cursor: none` in index.css.
 */
export default function CustomCursor({ mouse }) {
  const haloRef = useRef(null);
  const coreRef = useRef(null);
  const trailRef = useRef([]);
  const haloPos = useRef({ x: 0, y: 0 });
  const [trailDots, setTrailDots] = useState([]);
  const lastStamp = useRef(0);
  const idCounter = useRef(0);

  // Core + halo follow the mouse with rAF for buttery motion.
  useEffect(() => {
    let raf;
    const tick = () => {
      const target = mouse;
      // Halo lerps toward target → produces tail-light streak.
      haloPos.current.x += (target.x - haloPos.current.x) * 0.18;
      haloPos.current.y += (target.y - haloPos.current.y) * 0.18;
      if (haloRef.current) {
        haloRef.current.style.transform =
          `translate3d(${haloPos.current.x - 28}px, ${haloPos.current.y - 28}px, 0)`;
      }
      if (coreRef.current) {
        coreRef.current.style.transform =
          `translate3d(${target.x - 5}px, ${target.y - 5}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mouse]);

  // Stamp brief trail dots (max ~10 alive at once).
  useEffect(() => {
    const now = performance.now();
    if (now - lastStamp.current < 24) return; // throttle
    lastStamp.current = now;
    const id = ++idCounter.current;
    setTrailDots((prev) => {
      const next = [...prev, { id, x: mouse.x, y: mouse.y, born: now }];
      return next.slice(-12);
    });
    const timeout = setTimeout(() => {
      setTrailDots((prev) => prev.filter((d) => d.id !== id));
    }, 460);
    return () => clearTimeout(timeout);
  }, [mouse]);

  return (
    <>
      {/* Tail-light halo (soft, lagging) */}
      <div
        ref={haloRef}
        aria-hidden
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: 56,
          height: 56,
          borderRadius: '9999px',
          pointerEvents: 'none',
          mixBlendMode: 'screen',
          zIndex: 9998,
          background:
            'radial-gradient(circle, rgba(255,59,47,0.55) 0%, rgba(226,35,26,0.35) 35%, rgba(226,35,26,0) 70%)',
          willChange: 'transform',
          filter: 'blur(2px)',
        }}
      />
      {/* Trail dots */}
      {trailDots.map((d, i) => {
        const age = (performance.now() - d.born) / 460;
        const opacity = Math.max(0, 1 - age) * 0.8;
        const scale = 1 - age * 0.6;
        return (
          <div
            key={d.id}
            aria-hidden
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: 14,
              height: 14,
              borderRadius: '9999px',
              pointerEvents: 'none',
              mixBlendMode: 'screen',
              zIndex: 9997,
              transform: `translate3d(${d.x - 7}px, ${d.y - 7}px, 0) scale(${scale})`,
              background:
                'radial-gradient(circle, rgba(255,80,70,0.9) 0%, rgba(226,35,26,0.5) 50%, transparent 80%)',
              opacity,
              transition: 'opacity 360ms linear',
              filter: 'blur(1px)',
            }}
          />
        );
      })}
      {/* Bright core dot (sharp, tracks mouse exactly) */}
      <div
        ref={coreRef}
        aria-hidden
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: 10,
          height: 10,
          borderRadius: '9999px',
          pointerEvents: 'none',
          zIndex: 9999,
          background:
            'radial-gradient(circle, #fff 0%, #ffd2c8 40%, #ff3b2f 100%)',
          boxShadow:
            '0 0 12px rgba(255,80,70,0.9), 0 0 30px rgba(226,35,26,0.7)',
          willChange: 'transform',
        }}
      />
    </>
  );
}
