import { useEffect, useRef, useState } from 'react';

/**
 * Konami code (↑ ↑ ↓ ↓ ← → ← → B A) toggles a full-screen Mission Mode HUD:
 *
 *   - Top banner with system status
 *   - Targeting reticle that follows the cursor (rotates, locks on)
 *   - Side telemetry strips with fake live readouts
 *   - Bottom terminal-style ticker
 *   - Plays /bgm.mp3 as background music (paused when mode disengages)
 *   - The CSS `[data-mission-mode="on"]` styling adds vignette + scanlines
 */
const SEQUENCE = [
  'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
  'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
  'b', 'a',
];

export default function KonamiEasterEgg({ sound }) {
  const [active, setActive] = useState(false);
  const [toast, setToast] = useState(null);
  const reticleRef = useRef(null);
  // Mirror current state + latest `sound` in refs so the listener effect can
  // mount once and never re-bind. Prior version had `[sound]` as the dep
  // array; because the parent useSoundEffects hook returns a new object
  // identity each render, the effect re-ran constantly and the closure-local
  // `currentlyActive` reset to false every time — meaning the toggle could
  // never turn the mode OFF.
  const activeRef = useRef(false);
  const soundRef = useRef(sound);
  useEffect(() => { soundRef.current = sound; }, [sound]);

  // Listen for the code — kick BGM SYNCHRONOUSLY inside the keydown / click
  // handler so browsers count it as the user gesture for autoplay.
  useEffect(() => {
    let buffer = [];

    // Shared toggle — used by both the Konami sequence and the touch-device button.
    const toggle = () => {
      const next = !activeRef.current;
      activeRef.current = next;
      document.documentElement.setAttribute(
        'data-mission-mode',
        next ? 'on' : 'off'
      );
      setActive(next);
      setToast(next ? 'MISSION MODE · ENGAGED' : 'MISSION MODE · STANDDOWN');
      setTimeout(() => setToast(null), 2400);
      if (next) soundRef.current?.playBgm?.();
      else soundRef.current?.pauseBgm?.();
    };

    const onKey = (e) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      buffer.push(k);
      if (buffer.length > SEQUENCE.length) buffer = buffer.slice(-SEQUENCE.length);

      const matched =
        buffer.length === SEQUENCE.length &&
        buffer.every((v, i) => v === SEQUENCE[i]);
      if (!matched) return;
      buffer = [];
      toggle();
    };

    // Touch / mobile devices fire this from the floating MissionModeToggle button.
    const onCustom = () => toggle();

    window.addEventListener('keydown', onKey);
    window.addEventListener('krrish:toggle-mission-mode', onCustom);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('krrish:toggle-mission-mode', onCustom);
    };
  }, []);

  // Targeting reticle follows the cursor (DOM ref, no React renders)
  useEffect(() => {
    if (!active) return;
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let raf;
    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
    };
    const tick = () => {
      if (reticleRef.current) {
        reticleRef.current.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener('mousemove', onMove);
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [active]);

  return (
    <>
      {/* Toast on engage / standdown */}
      {toast && (
        <div
          role="status"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-[80] px-6 py-3 bg-spider-black/90 border border-spider-red text-spider-red font-mono text-xs uppercase tracking-[0.4em] backdrop-blur-md"
          style={{
            boxShadow: '0 0 30px rgba(255,0,60,0.6), inset 0 0 20px rgba(255,0,60,0.15)',
            animation: 'mission-toast-in 380ms cubic-bezier(0.2, 0.7, 0.2, 1)',
          }}
        >
          ▸ {toast}
        </div>
      )}

      {/* Full-screen HUD — only renders when active */}
      {active && (
        <div className="fixed inset-0 z-[75] pointer-events-none font-mono text-[10px] uppercase tracking-[0.3em] text-spider-red">
          {/* Top banner — pushed below the navbar so Resume / Sound stay reachable */}
          <div className="absolute inset-x-0 flex items-center justify-between px-6 py-3 bg-spider-black/80 border-b-2 border-spider-red backdrop-blur-md" style={{ top: 68 }}>
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-spider-red animate-pulse" />
              <span className="text-spider-red font-bold">MISSION MODE · ENGAGED</span>
              <span className="text-white/40 hidden sm:inline">|</span>
              <span className="text-white/60 hidden sm:inline">SUBJ_042</span>
              <span className="text-white/40 hidden md:inline">|</span>
              <span className="text-white/60 hidden md:inline">BGM · LIVE</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="desktop-only text-white/60">PRESS ↑↑↓↓←→←→ B A TO DISENGAGE</span>
              <span className="touch-only text-white/60">TAP THE MASK TO DISENGAGE</span>
            </div>
          </div>

          {/* Left strip — telemetry */}
          <div className="hidden md:flex absolute top-1/2 -translate-y-1/2 left-3 flex-col gap-2 p-3 bg-spider-black/70 border-l-2 border-spider-red backdrop-blur-md">
            <TelemetryRow label="HEART" value="064 BPM" />
            <TelemetryRow label="O2"    value="98.4 %" />
            <TelemetryRow label="ADRN"  value="HIGH" />
            <TelemetryRow label="JADOO" value="ONLINE" />
          </div>

          {/* Right strip — system status */}
          <div className="hidden md:flex absolute top-1/2 -translate-y-1/2 right-3 flex-col gap-2 p-3 bg-spider-black/70 border-r-2 border-spider-red backdrop-blur-md text-right">
            <TelemetryRow label="UPLINK"  value="GOOD" />
            <TelemetryRow label="WEAPON"  value="WEB-SHOT" />
            <TelemetryRow label="THRMAL"  value="STABLE" />
            <TelemetryRow label="LOCATION" value="NOIDA · SECURE" />
          </div>

          {/* Targeting reticle — follows cursor */}
          <div
            ref={reticleRef}
            className="absolute top-0 left-0 w-[180px] h-[180px]"
            style={{ animation: 'mission-reticle-pulse 1.4s ease-in-out infinite' }}
          >
            <div
              className="absolute inset-0 border-2 border-spider-red rounded-full"
              style={{ borderStyle: 'dashed', animation: 'reticle-spin 6s linear infinite' }}
            />
            <div
              className="absolute inset-6 border border-spider-red/70 rounded-full"
              style={{ animation: 'reticle-spin 4s linear infinite reverse' }}
            />
            {/* crosshair */}
            <div className="absolute top-1/2 left-0 right-0 h-px bg-spider-red/80" />
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-spider-red/80" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-spider-red rounded-full" />
            {/* corner ticks */}
            {['top-0 left-0', 'top-0 right-0', 'bottom-0 left-0', 'bottom-0 right-0'].map((p, i) => (
              <div
                key={i}
                className={`absolute ${p} w-4 h-4 border-spider-red`}
                style={{
                  borderTopWidth: p.includes('top') ? 2 : 0,
                  borderBottomWidth: p.includes('bottom') ? 2 : 0,
                  borderLeftWidth: p.includes('left') ? 2 : 0,
                  borderRightWidth: p.includes('right') ? 2 : 0,
                }}
              />
            ))}
            {/* lock-on label */}
            <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-[9px] text-spider-red whitespace-nowrap">
              ▸ TARGET · LOCK
            </div>
          </div>

          {/* Bottom terminal ticker */}
          <div className="absolute bottom-0 inset-x-0 px-6 py-3 bg-spider-black/85 border-t-2 border-spider-red overflow-hidden backdrop-blur-md">
            <div className="flex gap-12 whitespace-nowrap" style={{ animation: 'marquee-scroll 30s linear infinite' }}>
              {Array.from({ length: 4 }).map((_, i) => (
                <span key={i} className="text-white/70">
                  ▸ KRRISH-LINK ESTABLISHED · NEURAL CACHE WARM · 8K WATTS COMBAT-READY · WEB-SHOT CHAMBER LOADED · MOUNTAIN_BASE PING 12ms · STAY SHARP · SUBJ_042 ONLINE
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function TelemetryRow({ label, value }) {
  return (
    <div className="flex items-baseline gap-3">
      <span className="text-white/40 w-20">{label}</span>
      <span className="text-spider-red font-bold">{value}</span>
    </div>
  );
}
