import { motion, useScroll, useTransform } from 'framer-motion';
import { useEffect, useRef } from 'react';
import SectionHeading from './SectionHeading.jsx';
import { profile, stats } from '../data/portfolio.js';
import { WindStreaks } from './Hero.jsx';
import useMissionMode from '../hooks/useMissionMode.js';

/**
 * "Who is behind the mask" — two-column layout.
 *   LEFT  : cursor-spotlight reveal stage (portrait.png → portrait-2.png on cursor)
 *           with the same cinematic wind/cape sway used in the hero.
 *   RIGHT : SectionHeading + stats grid (now 2-col since the column is narrower).
 */
export default function About() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y1 = useTransform(scrollYProgress, [0, 1], [40, -40]);
  const y2 = useTransform(scrollYProgress, [0, 1], [-20, 20]);

  return (
    <section id="about" ref={ref} className="web-overlay">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          {/* LEFT — portrait reveal stage */}
          <PortraitRevealStage />

          {/* RIGHT — heading + stats */}
          <div>
            <SectionHeading
              kicker="ORIGIN STORY"
              title="WHO IS BEHIND THE MASK"
              accent={profile.summary}
            />

            <div className="mt-2 grid sm:grid-cols-2 gap-5">
              {stats.map((s, i) => (
                <motion.div
                  key={s.label}
                  style={{ y: i % 2 === 0 ? y1 : y2 }}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ duration: 0.6, delay: i * 0.06 }}
                  className="relative p-5 rounded-xl bg-spider-panel/80 border border-spider-red/15 backdrop-blur overflow-hidden group"
                >
                  <span
                    aria-hidden
                    className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-spider-red/30 blur-3xl group-hover:bg-spider-red/50 transition"
                  />
                  <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-spider-red/80">
                    STAT · 0{i + 1}
                  </p>
                  <p className="mt-2 heading-display text-4xl md:text-5xl text-white text-glow-red">
                    {s.value}
                  </p>
                  <p className="mt-1 text-xs text-white/60">{s.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Same reveal mechanic as the banner — single rAF loop drives the radial-gradient mask
 * and the flashlight cone. Reads cursor relative to its own stage rect, so it works
 * independently of the hero's identical loop.
 */
function PortraitRevealStage() {
  const stageRef = useRef(null);
  const maskedImgRef = useRef(null);
  const flashlightRef = useRef(null);
  const hoveringRef = useRef(false);
  const missionMode = useMissionMode();

  useEffect(() => {
    let raf;
    let mx = -300;
    let my = -300;
    let radius = 120;
    const REVEAL_RADIUS = 130;
    const HOVER_RADIUS = 170;

    const handleMove = (e) => {
      if (!stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      mx = e.clientX - rect.left;
      my = e.clientY - rect.top;
    };

    const tick = () => {
      const target = hoveringRef.current ? HOVER_RADIUS : REVEAL_RADIUS;
      radius += (target - radius) * 0.12;
      if (maskedImgRef.current) {
        const r = radius;
        const mask = `radial-gradient(circle ${r}px at ${mx}px ${my}px, #000 0%, #000 ${r * 0.45}px, transparent ${r}px)`;
        maskedImgRef.current.style.maskImage = mask;
        maskedImgRef.current.style.webkitMaskImage = mask;
      }
      if (flashlightRef.current) {
        flashlightRef.current.style.background =
          `radial-gradient(circle 320px at ${mx}px ${my}px, rgba(255,90,80,0.55) 0%, rgba(226,35,26,0.22) 35%, rgba(0,0,0,0) 70%)`;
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
    <motion.div
      initial={{ opacity: 0, x: -30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={{ duration: 0.8 }}
      className="w-full max-w-[520px] mx-auto lg:mx-0"
    >
      <div
        ref={stageRef}
        onMouseEnter={() => (hoveringRef.current = true)}
        onMouseLeave={() => (hoveringRef.current = false)}
        className="hero-stage"
      >
        {/* Layer 1 — base portrait. In Mission Mode this becomes the transformed portrait. */}
        <img
          src={missionMode ? '/portrait-2.webp' : '/portrait.webp'}
          alt={missionMode ? 'Krrish portrait' : 'Gourav Yadav portrait'}
          className="hero-img"
          loading="lazy"
          decoding="async"
          style={{
            objectPosition: 'center',
            zIndex: 1,
            filter: missionMode ? 'saturate(1.15) contrast(1.05)' : 'none',
          }}
        />

        {/* Wind streaks — drift across to sell the cape/hair-in-wind cinematics */}
        <WindStreaks />

        {/* Layer 2 — transformed portrait (cursor-masked, swaying). Hidden when Mission Mode is on
            because Layer 1 is already showing the transformed portrait. */}
        <img
          ref={maskedImgRef}
          src="/portrait-2.webp"
          alt="Transformed portrait"
          className="hero-img cape-sway"
          loading="lazy"
          decoding="async"
          style={{
            zIndex: 3,
            objectPosition: 'center',
            WebkitMaskRepeat: 'no-repeat',
            maskRepeat: 'no-repeat',
            filter: 'saturate(1.15) contrast(1.05)',
            opacity: missionMode ? 0 : 1,
            transition: 'opacity 700ms cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        />

        {/* Flashlight cone glow under the cursor — also hidden in Mission Mode */}
        <div
          ref={flashlightRef}
          className="flashlight-cone"
          style={{
            zIndex: 4,
            opacity: missionMode ? 0 : 1,
            transition: 'opacity 500ms ease',
          }}
        />

        {/* Caption strip */}
        <div
          className="absolute bottom-0 inset-x-0 px-5 py-4 z-[6] pointer-events-none"
          style={{
            background: 'linear-gradient(180deg, transparent 0%, rgba(10,2,3,0.88) 75%)',
          }}
        >
          <div className="flex items-end justify-between text-[10px] font-mono uppercase tracking-[0.35em] text-white/70">
            <span>FILE · ORIGIN</span>
            <span className="text-spider-red">HOVER TO REVEAL</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
