import { useEffect, useRef } from 'react';

/**
 * Magnetic interaction — when the cursor is within `range` px of the element's
 * bounding box, the element shifts toward the cursor by `pull` × distance.
 *
 * Usage:
 *   const ref = useMagnetic({ range: 100, pull: 0.35 });
 *   <button ref={ref}>...</button>
 *
 * Direct DOM ref mutation in a single rAF loop — no React state, no re-renders.
 * On pointer leave / out-of-range, the element springs back to (0,0) via lerp.
 */
export default function useMagnetic({ range = 100, pull = 0.35 } = {}) {
  const elRef = useRef(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    let mx = -9999;
    let my = -9999;
    let tx = 0; // current translate
    let ty = 0;
    let rx = 0; // target translate
    let ry = 0;
    let raf;

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
    };

    const tick = () => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      // distance from element center to cursor
      const dx = mx - cx;
      const dy = my - cy;
      const dist = Math.hypot(dx, dy);
      const radius = Math.max(r.width, r.height) / 2 + range;

      if (dist < radius) {
        const strength = (1 - dist / radius) * pull;
        rx = dx * strength;
        ry = dy * strength;
      } else {
        rx = 0;
        ry = 0;
      }

      // Lerp toward target — gives the spring-back feel on exit
      tx += (rx - tx) * 0.18;
      ty += (ry - ty) * 0.18;
      el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;

      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove);
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf);
      el.style.transform = '';
    };
  }, [range, pull]);

  return elRef;
}
