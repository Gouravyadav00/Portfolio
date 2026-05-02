import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useRef } from 'react';

/**
 * Mouse-follow 3D tilt card with springy return + cursor-tracked specular sheen.
 *
 *   - Tilts up to ±maxTilt deg on X and Y based on cursor position over the card.
 *   - rx/ry pass through useSpring → smooth, never feels jittery.
 *   - A radial glow follows the cursor (existing behavior preserved).
 *   - A diagonal specular highlight slides across the card with the cursor —
 *     the parallax that sells "this is a real surface."
 *
 * Driven entirely by motion values, so cursor moves do NOT trigger React
 * re-renders of the card or its children — animation runs on the GPU via the
 * style channel.
 */
export default function TiltCard({ children, className = '', maxTilt = 10, glowColor = '#E2231A' }) {
  const ref = useRef(null);

  // Normalised cursor position in [0, 1] x [0, 1].
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);

  // Raw tilt → spring-smoothed tilt.
  const rxRaw = useTransform(py, [0, 1], [maxTilt, -maxTilt]);
  const ryRaw = useTransform(px, [0, 1], [-maxTilt, maxTilt]);
  const rx = useSpring(rxRaw, { stiffness: 220, damping: 18, mass: 0.6 });
  const ry = useSpring(ryRaw, { stiffness: 220, damping: 18, mass: 0.6 });

  // Cursor glow position (percentages of the card box).
  const glowXPct = useTransform(px, (p) => `${(p * 100).toFixed(2)}%`);
  const glowYPct = useTransform(py, (p) => `${(p * 100).toFixed(2)}%`);
  const glowBg = useMotionTemplate`radial-gradient(circle 260px at ${glowXPct} ${glowYPct}, ${glowColor}33 0%, transparent 60%)`;

  // Specular sheen — bright stripe that slides as the cursor moves left↔right.
  const sheenX = useTransform(px, (p) => `${(-30 + p * 160).toFixed(2)}%`);

  // Hover opacity (0 when not hovering, 1 when over the card).
  const hoverOpacity = useMotionValue(0);
  const hoverOpacitySpring = useSpring(hoverOpacity, { stiffness: 220, damping: 24 });

  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    px.set((e.clientX - rect.left) / rect.width);
    py.set((e.clientY - rect.top) / rect.height);
    hoverOpacity.set(1);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
    hoverOpacity.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`tilt-card relative ${className}`}
      style={{
        rotateX: rx,
        rotateY: ry,
        transformPerspective: 900,
        transformStyle: 'preserve-3d',
      }}
    >
      {/* Cursor radial glow */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{
          background: glowBg,
          opacity: hoverOpacitySpring,
          mixBlendMode: 'screen',
        }}
      />

      {/* Specular sheen — diagonal stripe that slides with cursor */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden"
        style={{ opacity: hoverOpacitySpring }}
      >
        <motion.div
          className="absolute inset-y-[-20%] w-[55%]"
          style={{
            x: sheenX,
            background:
              'linear-gradient(110deg, transparent 30%, rgba(255,255,255,0.18) 50%, transparent 72%)',
            mixBlendMode: 'screen',
            filter: 'blur(2px)',
          }}
        />
      </motion.div>

      {children}
    </motion.div>
  );
}
