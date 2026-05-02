import { Suspense, lazy, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { profile } from '../data/portfolio.js';
import useMagnetic from '../hooks/useMagnetic.js';
import useMissionMode from '../hooks/useMissionMode.js';

const HeroBackground3D = lazy(() => import('./HeroBackground3D.jsx'));

/**
 * Hero / Banner with cursor-spotlight reveal.
 *
 * Compositing layers (z-stack):
 *   1. <img src="me.png">              — base, always visible.
 *   2. <img src="spiderman.png">       — cursor-spotlight overlay (radial-gradient mask).
 *   3. <img src="spiderman.png">       — full-reveal overlay, fades in via opacity when revealAll is true.
 *   4. flashlight cone glow (div)      — soft red beam that brightens the spotlight area.
 *
 * Animation strategy:
 *   - Single requestAnimationFrame loop drives both the mask string and the flashlight gradient.
 *   - We bypass React state churn for mouse-following — DOM is mutated directly via refs.
 *   - revealAll → smooth opacity crossfade between the cursor-masked spider-man and a fully-visible copy.
 */
export default function Hero({ revealAll, setRevealAll, sound }) {
  const stageRef = useRef(null);
  const maskedImgRef = useRef(null);
  const flashlightRef = useRef(null);
  const headingRef = useRef(null);
  const hoveringRef = useRef(false);
  const ctaRef = useMagnetic({ range: 110, pull: 0.3 });
  const missionMode = useMissionMode();
  // In Mission Mode the entire stage is forced to Krrish — both layers show the suit.
  const showKrrish = revealAll || missionMode;

  const { scrollY } = useScroll();
  const titleY = useTransform(scrollY, [0, 600], [0, -100]);
  const stageY = useTransform(scrollY, [0, 600], [0, -40]);
  const stageRot = useTransform(scrollY, [0, 600], [0, -4]);
  const taglineOpacity = useTransform(scrollY, [0, 240], [1, 0]);

  // Single animation loop: smooth radius lerp, real-time mask + flashlight cone + 3D text shadow.
  useEffect(() => {
    let raf;
    let stageMouseX = -300;
    let stageMouseY = -300;
    let viewportNX = 0; // -1..1 horizontal (left → right)
    let viewportNY = 0; // -1..1 vertical (top → bottom)
    let radius = 120;
    const REVEAL_RADIUS = 130; // tighter spotlight inside the image
    const HOVER_RADIUS = 160;

    const handleMove = (e) => {
      // Cursor position relative to the photo stage (for the spotlight).
      if (stageRef.current) {
        const rect = stageRef.current.getBoundingClientRect();
        stageMouseX = e.clientX - rect.left;
        stageMouseY = e.clientY - rect.top;
      }
      // Viewport-normalized position (for the 3D text shadow).
      viewportNX = (e.clientX / window.innerWidth) * 2 - 1;
      viewportNY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const tick = () => {
      // ── photo spotlight (mask) ──
      const target = hoveringRef.current ? HOVER_RADIUS : REVEAL_RADIUS;
      radius += (target - radius) * 0.12;
      if (maskedImgRef.current) {
        const r = radius;
        const mask = `radial-gradient(circle ${r}px at ${stageMouseX}px ${stageMouseY}px, #000 0%, #000 ${r * 0.45}px, transparent ${r}px)`;
        maskedImgRef.current.style.maskImage = mask;
        maskedImgRef.current.style.webkitMaskImage = mask;
      }

      // ── flashlight cone ──
      if (flashlightRef.current) {
        flashlightRef.current.style.background =
          `radial-gradient(circle 320px at ${stageMouseX}px ${stageMouseY}px, rgba(255,90,80,0.55) 0%, rgba(226,35,26,0.22) 35%, rgba(0,0,0,0) 70%)`;
      }

      // ── 3D text shadow on the title — exact formula from the reference SpiderScene ──
      if (headingRef.current) {
        // Reference uses (e.clientX/iw - 0.5) * 20 for x and *10 for y; viewportNX/NY range -1..1
        // so the equivalent is viewportNX * 10 (since (n / iw - 0.5) * 20 == viewportNX * 10).
        const x = viewportNX * 10;
        const y = viewportNY * 5;
        headingRef.current.style.textShadow =
          `${x}px ${y}px 0 rgba(255, 0, 60, 0.6), ${-x * 0.5}px ${-y * 0.5}px 30px rgba(255, 0, 60, 0.4)`;
      }

      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMove);
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      id="home"
      className="web-overlay min-h-screen flex flex-col items-center justify-center pt-28 pb-16 overflow-hidden"
    >
      {/* Atmospheric red rim glow behind the whole hero — kept as-is so the theme stays red, not black */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 100%, rgba(226,35,26,0.22) 0%, transparent 55%), radial-gradient(circle at 12% 28%, rgba(166,14,4,0.22) 0%, transparent 45%)',
        }}
      />

      {/* 3D background — sphere, orbiting rings, floating hexagons. Lazy so three.js stays off the critical path. */}
      <Suspense fallback={null}>
        <HeroBackground3D />
      </Suspense>

      <div className="relative z-10 grid md:grid-cols-2 gap-10 lg:gap-16 items-center max-w-7xl w-full">
        {/* LEFT — Title block (mirrors the reference banner: kicker → split title → desc → CTA) */}
        <motion.div style={{ y: titleY }} className="order-2 md:order-1 px-2 max-w-2xl">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            style={{ opacity: taglineOpacity }}
            className="font-marker mb-4 rotate-[-2deg] text-2xl tracking-widest text-spider-red md:text-4xl"
          >
            NOIDA'S OWN
          </motion.h2>

          <motion.h1
            ref={headingRef}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.18 }}
            className="font-oswald text-7xl font-bold uppercase leading-[0.8] tracking-tighter text-white md:text-[9rem] transition-[text-shadow] duration-100"
            style={{ willChange: 'text-shadow' }}
          >
            Gourav<br />
            <span className="text-stroke">Yadav</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="mt-8 max-w-[45ch] text-lg leading-relaxed text-white/60"
          >
            Subject 042. Unauthorized neural overclock detected. Heightened spatial awareness for distributed systems, bio-electric discharge across FastAPI codebases, and localized gravity manipulation over four shipped products in eight months.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.85 }}
            className="mt-10 flex flex-wrap gap-4 items-center"
          >
            <a
              ref={ctaRef}
              href="#projects"
              onClick={() => sound?.whoosh()}
              className="group relative inline-flex items-center gap-4 bg-spider-red px-8 py-4 font-oswald text-xl font-bold uppercase tracking-widest text-spider-black transition-colors duration-150 hover:bg-white"
            >
              <span className="relative z-10">Activate Krrish Protocol</span>
              <span className="relative z-10 transition-transform group-hover:translate-x-2">→</span>
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 1.1 }}
            className="mt-8 flex items-center gap-3 text-xs font-mono text-white/40"
          >
            <span className="w-2 h-2 rounded-full bg-spider-red animate-pulse-slow" />
            HOVER OVER THE FRAME — let the mask find what's underneath.
          </motion.div>
        </motion.div>

        {/* RIGHT — Reveal stage */}
        <motion.div
          style={{ y: stageY, rotate: stageRot }}
          className="order-1 md:order-2 flex flex-col items-center"
        >
          {/* Sleek segmented identity toggle — hidden only in Mission Mode (Konami-activated Krrish);
              the manual Mask Off / Mask On toggle stays visible so users can switch back. */}
          {!missionMode && (
            <IdentityToggle revealAll={revealAll} setRevealAll={setRevealAll} sound={sound} />
          )}

          {/* Stage — frameless, no box, drop-shadow only */}
          <div className="relative w-full max-w-[580px]">
            <div
              ref={stageRef}
              onMouseEnter={() => (hoveringRef.current = true)}
              onMouseLeave={() => (hoveringRef.current = false)}
              className="hero-stage"
            >
              {/* Layer 1 — base image. In Mission Mode this becomes Krrish too. */}
              <img
                src={missionMode ? '/spiderman.webp' : '/me.webp'}
                alt={missionMode ? 'Krrish' : 'Gourav Yadav'}
                className="hero-img"
                style={{
                  objectPosition: missionMode ? '55% center' : '20% center',
                  zIndex: 1,
                  filter: missionMode ? 'saturate(1.15) contrast(1.05)' : 'none',
                }}
              />

              {/* Wind streaks — drift behind the figure, sells the cape/hair-in-wind feel */}
              <WindStreaks />

              {/* Layer 2 — transformed-identity cursor-masked overlay (visible only inside spotlight).
                  Hidden when showKrrish is true (full reveal takes over). */}
              <img
                ref={maskedImgRef}
                src="/spiderman.webp"
                alt="Identity overlay"
                className="hero-img cape-sway"
                style={{
                  zIndex: 3,
                  objectPosition: '55% center',
                  WebkitMaskRepeat: 'no-repeat',
                  maskRepeat: 'no-repeat',
                  filter: 'saturate(1.15) contrast(1.05)',
                  opacity: showKrrish ? 0 : 1,
                  transition: 'opacity 700ms cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              />

              {/* Layer 3 — transformed-identity full overlay, faded in when showKrrish is true */}
              <img
                src="/spiderman.webp"
                alt="Identity full reveal"
                className="hero-img cape-sway"
                style={{
                  zIndex: 4,
                  objectPosition: '55% center',
                  filter: 'saturate(1.1) contrast(1.05)',
                  opacity: showKrrish ? 1 : 0,
                  transition: 'opacity 700ms cubic-bezier(0.4, 0, 0.2, 1)',
                  animationDelay: '-1.2s',
                }}
              />

              {/* Layer 4 — flashlight cone glow that follows the cursor */}
              <div
                ref={flashlightRef}
                className="flashlight-cone"
                style={{
                  opacity: showKrrish ? 0 : 1,
                  transition: 'opacity 500ms ease',
                  zIndex: 5,
                }}
              />

              {/* Bottom gradient + caption strip */}
              <div
                className="absolute bottom-0 inset-x-0 px-5 py-4 z-[6] pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, transparent 0%, rgba(10,2,3,0.88) 75%)',
                }}
              >
                <div className="flex items-end justify-between text-[10px] font-mono uppercase tracking-[0.35em] text-white/70">
                  <span>SPECIMEN · 002</span>
                  <span className="text-spider-red">{showKrrish ? 'IDENTITY · KRRISH' : 'IDENTITY · GOURAV'}</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Floating dust motes around hero (DOM, in addition to the WebGL field) */}
      <DomDust />

      {/* Velocity-style stats sidebar — anchored to the right edge, desktop only */}
      <VelocityStats />

      {/* Scroll cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.6 }}
        style={{ opacity: taglineOpacity }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[10px] font-mono uppercase tracking-[0.4em] text-white/40 flex flex-col items-center gap-2"
      >
        <span>SCROLL</span>
        <span className="block w-px h-10 bg-gradient-to-b from-spider-red to-transparent" />
      </motion.div>
    </section>
  );
}

/**
 * Two-segment identity toggle. The active segment is filled red, the other is muted.
 * A spring-animated pill slides between them when toggled.
 */
function IdentityToggle({ revealAll, setRevealAll, sound }) {
  const click = (next) => () => {
    setRevealAll(next);
    sound?.snap();
  };
  return (
    <div className="mb-6 flex justify-center">
      <div className="relative inline-flex p-1 bg-spider-black/80 backdrop-blur-md border border-white/10 rounded-md font-mono text-[11px] uppercase tracking-[0.3em] select-none hover:border-spider-red/40 transition-colors">
        <motion.span
          aria-hidden
          className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-spider-red rounded-[5px] pointer-events-none"
          initial={false}
          animate={{ left: revealAll ? 'calc(50% + 0px)' : '4px' }}
          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          style={{ boxShadow: '0 0 24px rgba(226,35,26,0.55)' }}
        />
        <ToggleButton active={!revealAll} onClick={click(false)} label="Mask Off" />
        <ToggleButton active={revealAll}  onClick={click(true)}  label="Mask On"  />
      </div>
    </div>
  );
}

function ToggleButton({ active, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative px-6 py-2 rounded-[5px] transition-all duration-200 ${
        active ? 'text-white' : 'text-white/55'
      }`}
    >
      {/* Hover glow only visible on the inactive segment */}
      {!active && (
        <span
          aria-hidden
          className="absolute inset-0 rounded-[5px] bg-spider-red/0 group-hover:bg-spider-red/20 transition-colors duration-200"
        />
      )}
      <span className={`relative ${active ? '' : 'group-hover:text-white group-hover:drop-shadow-[0_0_6px_rgba(226,35,26,0.7)]'} transition`}>
        {label}
      </span>
    </button>
  );
}

/**
 * Velocity stats — direct match of the reference banner sidebar.
 * Three labeled metrics, font-oswald bold, tabular-nums, with a chunky 4px right border in
 * neon → rust → concrete colors. Anchored to the right edge of the hero on lg+ screens.
 */
function VelocityStats() {
  const stats = [
    { label: 'Terminal Velocity', value: '184.2 MPH',  border: 'border-spider-red' },
    { label: 'Tensile Strength',  value: '8,400 PSI',  border: 'border-spider-deep' },
    { label: 'Reflex Index',      value: '99.8%',      border: 'border-white/70' },
  ];
  return (
    <div className="hidden lg:flex absolute right-6 xl:right-10 top-1/2 -translate-y-1/2 z-10 flex-col gap-6 text-right font-oswald select-none pointer-events-none">
      {stats.map((s, i) => (
        <motion.div
          key={s.label}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 1.0 + i * 0.12 }}
          className={`border-r-4 ${s.border} pr-4`}
        >
          <div className="text-xs uppercase tracking-widest text-white/50">
            {s.label}
          </div>
          <div className="text-3xl font-bold tabular-nums text-white md:text-4xl">
            {s.value}
          </div>
        </motion.div>
      ))}
    </div>
  );
}

/**
 * Six staggered streaks drift across the stage — pure CSS animation, mix-blend screen.
 * Lives inside the .hero-stage at z-index 2, below the cursor mask (z-3) and flashlight (z-5).
 */
export function WindStreaks() {
  return (
    <div className="wind-streaks" aria-hidden>
      <span /><span /><span /><span /><span /><span />
    </div>
  );
}

function DomDust() {
  // Sparse extra DOM motes — additional depth on top of the WebGL field.
  const motes = Array.from({ length: 10 }, (_, i) => ({
    left: `${Math.random() * 100}%`,
    top: `${Math.random() * 100}%`,
    size: 2 + Math.random() * 3,
    delay: Math.random() * 6,
    duration: 8 + Math.random() * 8,
  }));
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {motes.map((m, i) => (
        <span
          key={i}
          className="dust-mote animate-float"
          style={{
            left: m.left,
            top: m.top,
            width: m.size,
            height: m.size,
            animationDelay: `${m.delay}s`,
            animationDuration: `${m.duration}s`,
            opacity: 0.4,
          }}
        />
      ))}
    </div>
  );
}
