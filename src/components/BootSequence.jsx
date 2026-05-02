import { useEffect, useRef, useState } from 'react';

/**
 * Cinematic shard-assembly intro.
 *
 * Wedge-shaped slices of /mask.webp explode into 3D space (translated + rotated under
 * a perspective camera) and fly back inward to assemble the full mask. Once locked, a
 * shockwave + halo glow pulses, a white scanline burst calibrates, and the black
 * curtains split open to reveal the site.
 *
 * Pure CSS / DOM — no Three.js on the critical path. Plays on every page load
 * (no localStorage gating) so the intro is part of the experience each visit.
 * ESC skips immediately; prefers-reduced-motion bypasses entirely.
 *
 * Timeline (≈ 2.7 s):
 *   0    – 60ms   : init        — shards scattered, opacity 0
 *   60   – 1500ms : assemble    — shards transition home, K + brackets fade in
 *   1500 – 1850ms : lock        — halo + shockwave pulse, scan ring fades out
 *   1850 – 2050ms : flash       — radial white flash + scanline burst
 *   2050 – 2700ms : split       — top/bottom curtains slide apart, site appears
 */
const N_SHARDS = 10;

// 10 wedge shards radiating from the centre. Each shard's clip-path is a triangle
// from (50%, 50%) to two adjacent points on the rim of the bounding box, spaced
// evenly around the circle and projected onto the square edge. Together the
// triangles tile the bounding square exactly — when each shard's transform is
// reset to identity, they reassemble the original mask image.
function buildShards() {
  const rim = [];
  for (let k = 0; k <= N_SHARDS; k++) {
    const theta = (k / N_SHARDS) * Math.PI * 2 - Math.PI / 2; // start at top
    const cx = Math.cos(theta);
    const cy = Math.sin(theta);
    const m = Math.max(Math.abs(cx), Math.abs(cy)); // project onto unit square
    rim.push([50 + (cx / m) * 50, 50 + (cy / m) * 50]);
  }
  const shards = [];
  for (let k = 0; k < N_SHARDS; k++) {
    const a = rim[k];
    const b = rim[k + 1];
    // Outward direction = vector from centre to midpoint of edge a-b.
    const dirX = (a[0] + b[0]) / 2 - 50;
    const dirY = (a[1] + b[1]) / 2 - 50;
    const len = Math.hypot(dirX, dirY) || 1;
    // Deterministic pseudo-random so layout is identical across reloads.
    const r1 = Math.sin(k * 53.131 + 1.7) * 0.5 + 0.5;
    const r2 = Math.sin(k * 17.91 + 4.2) * 0.5 + 0.5;
    shards.push({
      clip: `polygon(50% 50%, ${a[0].toFixed(2)}% ${a[1].toFixed(2)}%, ${b[0].toFixed(2)}% ${b[1].toFixed(2)}%)`,
      tx: (dirX / len) * 320,
      ty: (dirY / len) * 320,
      tz: -260 - r1 * 360,
      rx: -32 + r2 * 64,
      ry: -32 + r1 * 64,
      rz: Math.sin(k * 7.13) * 20,
      delay: Math.round(k * 38),
    });
  }
  return shards;
}

const SHARDS = buildShards();

export default function BootSequence({ onDone }) {
  const [phase, setPhase] = useState('init');
  const [skip, setSkip] = useState(false);

  // Keep latest onDone in a ref so the timer effect can stay mount-only —
  // the parent passes a fresh inline arrow each render, and depending on
  // it would restart the intro on every parent re-render (e.g. mousemove).
  const onDoneRef = useRef(onDone);
  useEffect(() => { onDoneRef.current = onDone; }, [onDone]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setSkip(true);
      onDoneRef.current?.();
      return;
    }

    const t1 = setTimeout(() => setPhase('assemble'), 60);
    const t2 = setTimeout(() => setPhase('lock'), 1500);
    const t3 = setTimeout(() => setPhase('flash'), 1850);
    const t4 = setTimeout(() => setPhase('split'), 2050);
    const t5 = setTimeout(() => {
      setPhase('gone');
      onDoneRef.current?.();
    }, 2700);

    const onKey = (e) => {
      if (e.key === 'Escape') {
        setPhase('gone');
        onDoneRef.current?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      [t1, t2, t3, t4, t5].forEach(clearTimeout);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  if (skip || phase === 'gone') return null;

  const assembled = phase !== 'init';
  const locked = phase === 'lock' || phase === 'flash' || phase === 'split';
  const flash = phase === 'flash';
  const split = phase === 'split';

  return (
    <div
      className="fixed inset-0 z-[9999] overflow-hidden bg-spider-black"
      style={{ pointerEvents: split ? 'none' : 'all' }}
    >
      {/* Atmospheric red glow at centre */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(226,35,26,0.22) 0%, rgba(0,0,0,0) 55%)',
        }}
      />

      {/* Big stroked K behind everything — brand callback, blurred initially */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <span
          className="font-oswald font-black select-none"
          style={{
            fontSize: 'min(58vw, 78vh)',
            lineHeight: 1,
            letterSpacing: '-0.06em',
            WebkitTextStroke: '2px rgba(255,0,60,0.55)',
            color: 'transparent',
            filter: assembled ? 'blur(0.5px)' : 'blur(14px)',
            opacity: assembled ? 0.32 : 0,
            transform: assembled ? 'scale(1)' : 'scale(0.92)',
            transition:
              'filter 1400ms ease, opacity 1400ms ease, transform 1400ms ease',
          }}
        >
          K
        </span>
      </div>

      {/* Mask assembly stage — perspective container */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{ perspective: '1400px', perspectiveOrigin: '50% 50%' }}
      >
        <div
          className="relative"
          style={{
            width: 'min(46vw, 68vh)',
            aspectRatio: '1024 / 1536',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* HUD bracket corners */}
          <Bracket pos="tl" visible={assembled} />
          <Bracket pos="tr" visible={assembled} />
          <Bracket pos="bl" visible={assembled} />
          <Bracket pos="br" visible={assembled} />

          {/* Sweep ring — full revolution during assembly, fades on lock */}
          <div
            aria-hidden
            className="absolute -inset-[12%] pointer-events-none"
            style={{
              borderRadius: '50%',
              background:
                'conic-gradient(from 0deg, transparent 0%, rgba(255,0,60,0.85) 6%, rgba(255,255,255,0.35) 8%, transparent 14%, transparent 100%)',
              maskImage:
                'radial-gradient(circle, transparent 0 60%, black 60.4% 62%, transparent 62.4% 100%)',
              WebkitMaskImage:
                'radial-gradient(circle, transparent 0 60%, black 60.4% 62%, transparent 62.4% 100%)',
              animation: assembled ? 'kr-boot-scan 1500ms linear forwards' : 'none',
              opacity: locked ? 0 : 1,
              transition: 'opacity 350ms ease',
            }}
          />

          {/* Shockwave ring — pulses out at the moment of lock */}
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{
              border: '2px solid rgba(255,0,60,0.85)',
              borderRadius: '50%',
              animation: locked ? 'kr-boot-shock 700ms ease-out forwards' : 'none',
              opacity: 0,
            }}
          />

          {/* Halo glow that turns on once locked */}
          <div
            aria-hidden
            className="absolute -inset-[10%] pointer-events-none rounded-[40%]"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(255,30,30,0.55) 0%, rgba(255,30,30,0.18) 40%, transparent 70%)',
              opacity: locked ? 1 : 0,
              transition: 'opacity 600ms ease',
              filter: 'blur(20px)',
            }}
          />

          {/* The shards — same image, different clip-paths, animated transforms */}
          {SHARDS.map((s, i) => (
            <div
              key={i}
              aria-hidden
              className="absolute inset-0"
              style={{
                backgroundImage: 'url(/mask.webp)',
                backgroundSize: 'contain',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                clipPath: s.clip,
                WebkitClipPath: s.clip,
                transformOrigin: 'center center',
                willChange: 'transform, opacity',
                transform: assembled
                  ? 'translate3d(0,0,0) rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1)'
                  : `translate3d(${s.tx}px, ${s.ty}px, ${s.tz}px) rotateX(${s.rx}deg) rotateY(${s.ry}deg) rotateZ(${s.rz}deg) scale(0.7)`,
                opacity: assembled ? 1 : 0,
                transition: `transform 1100ms cubic-bezier(0.2, 0.8, 0.2, 1) ${s.delay}ms, opacity 700ms ease ${s.delay}ms, filter 400ms ease`,
                filter: locked
                  ? 'drop-shadow(0 0 22px rgba(255,0,60,0.85)) brightness(1.12)'
                  : 'drop-shadow(0 0 8px rgba(255,0,60,0.5))',
              }}
            />
          ))}
        </div>
      </div>

      {/* HUD overlay text */}
      <div className="absolute top-6 left-8 text-[10px] font-mono uppercase tracking-[0.35em] text-white/40">
        SYS // KRRISH PROTOCOL
      </div>
      <div className="absolute top-6 right-8 text-[10px] font-mono uppercase tracking-[0.35em] text-spider-red">
        <BootCounter active={assembled && !split} />
      </div>
      <div className="absolute bottom-6 left-8 text-[10px] font-mono uppercase tracking-[0.35em] text-white/40">
        STATUS // <BootStatus phase={phase} />
      </div>
      <div className="absolute bottom-6 right-8 text-[10px] font-mono uppercase tracking-[0.3em] text-white/40">
        ESC to skip
      </div>

      {/* Calibration flash + scanlines */}
      {flash && (
        <>
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at center, rgba(255,255,255,0.85), rgba(255,0,60,0.4) 35%, transparent 75%)',
              animation: 'kr-flash-pulse 220ms ease-out',
            }}
          />
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0 1px, transparent 1px 3px)',
              mixBlendMode: 'overlay',
            }}
          />
        </>
      )}

      {/* Curtain split — top + bottom slide apart */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-1/2 bg-spider-black"
        style={{
          transform: split ? 'translateY(-100%)' : 'translateY(0)',
          transition: 'transform 600ms cubic-bezier(0.65, 0, 0.35, 1)',
          borderBottom: '1px solid rgba(255,0,60,0.55)',
          boxShadow: '0 0 40px rgba(255,0,60,0.4)',
        }}
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-1/2 bg-spider-black"
        style={{
          transform: split ? 'translateY(100%)' : 'translateY(0)',
          transition: 'transform 600ms cubic-bezier(0.65, 0, 0.35, 1)',
          borderTop: '1px solid rgba(255,0,60,0.55)',
          boxShadow: '0 0 40px rgba(255,0,60,0.4)',
        }}
      />
    </div>
  );
}

function Bracket({ pos, visible }) {
  const offsets = {
    tl: { top: -14, left: -14, borderTop: '2px solid #ff003c', borderLeft: '2px solid #ff003c' },
    tr: { top: -14, right: -14, borderTop: '2px solid #ff003c', borderRight: '2px solid #ff003c' },
    bl: { bottom: -14, left: -14, borderBottom: '2px solid #ff003c', borderLeft: '2px solid #ff003c' },
    br: { bottom: -14, right: -14, borderBottom: '2px solid #ff003c', borderRight: '2px solid #ff003c' },
  };
  return (
    <span
      aria-hidden
      className="absolute pointer-events-none"
      style={{
        width: 18,
        height: 18,
        ...offsets[pos],
        boxShadow: '0 0 8px rgba(255,0,60,0.7)',
        opacity: visible ? 1 : 0,
        transition: 'opacity 600ms ease 200ms',
      }}
    />
  );
}

function BootCounter({ active }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!active) return;
    const start = performance.now();
    const dur = 1450;
    let raf;
    const tick = (t) => {
      const k = Math.min(1, (t - start) / dur);
      setV(Math.round(k * 100));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);
  return (
    <span>
      BIO-LOAD <span className="text-white">{String(v).padStart(3, '0')}%</span>
    </span>
  );
}

function BootStatus({ phase }) {
  const text =
    phase === 'lock' || phase === 'flash'
      ? 'IDENTITY LOCKED'
      : phase === 'split'
      ? 'TRANSMIT'
      : 'COMPILING IDENTITY ...';
  return <span>{text}</span>;
}
