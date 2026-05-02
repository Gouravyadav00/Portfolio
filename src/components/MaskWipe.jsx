import { useEffect, useRef, useState } from 'react';

/**
 * Cinematic transition using /mask.png. When the section enters the viewport,
 * a giant red-tinted mask image flies across the section as a wipe element.
 *
 *   - Mask starts off-screen (left or right depending on `side`)
 *   - Mask scales + translates across the section, ~1100ms
 *   - Mask fades out as it exits the opposite side
 *
 * Triggered once per section via IntersectionObserver, only when the section
 * sits in the middle of the viewport (so the wipe doesn't fire prematurely).
 */
export default function MaskWipe({ children, side = 'left' }) {
  const wrapRef = useRef(null);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const node = wrapRef.current;
    if (!node) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && !armed) {
            setArmed(true);
            obs.disconnect();
          }
        });
      },
      {
        rootMargin: '-35% 0px -35% 0px',
        threshold: 0.01,
      }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [armed]);

  // Direction of travel
  const fromX = side === 'left' ? '-130%' : '130%';
  const toX = side === 'left' ? '130%' : '-130%';
  const fromRot = side === 'left' ? -15 : 15;
  const toRot = side === 'left' ? 15 : -15;

  return (
    <div ref={wrapRef} className="relative">
      {children}

      {/* The mask wipe — overlay sized to the section */}
      <div
        aria-hidden
        className="absolute inset-0 overflow-hidden pointer-events-none z-30"
        style={{ opacity: armed ? 1 : 0 }}
      >
        <img
          src="/mask.webp"
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute top-1/2 left-1/2"
          style={{
            // BIG — fills the section vertically, fans out horizontally
            height: '140vh',
            width: 'auto',
            maxWidth: 'none',
            // tint the mask red via filter
            filter:
              'drop-shadow(0 0 80px rgba(255,0,60,0.95)) drop-shadow(0 0 200px rgba(255,0,60,0.55)) brightness(1.1)',
            transform: armed
              ? `translate(calc(${toX} - 50%), -50%) rotate(${toRot}deg) scale(1.25)`
              : `translate(calc(${fromX} - 50%), -50%) rotate(${fromRot}deg) scale(0.8)`,
            transition:
              'transform 1100ms cubic-bezier(0.7, 0, 0.3, 1), opacity 700ms ease',
            opacity: armed ? 0 : 1,
            animation: armed ? 'mask-wipe-fade 1100ms ease-out forwards' : 'none',
          }}
        />
      </div>
    </div>
  );
}
