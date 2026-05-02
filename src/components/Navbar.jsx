import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import useMagnetic from '../hooks/useMagnetic.js';
import useMissionMode from '../hooks/useMissionMode.js';

const links = [
  { id: 'home', label: 'HOME' },
  { id: 'about', label: 'ORIGIN' },
  { id: 'skills', label: 'ARSENAL' },
  { id: 'experience', label: 'MISSIONS' },
  { id: 'projects', label: 'PROJECTS' },
  { id: 'contact', label: 'CONTACT' },
];

export default function Navbar({ sound }) {
  const [scrolled, setScrolled] = useState(false);
  const missionMode = useMissionMode();
  const resumeRef = useMagnetic({ range: 80, pull: 0.4 });
  const soundRef = useMagnetic({ range: 60, pull: 0.35 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.nav
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className={`fixed top-0 inset-x-0 z-50 transition-all ${
        scrolled
          ? 'backdrop-blur-md bg-spider-black/70 border-b border-spider-red/15'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8 py-4 flex items-center justify-between">
        <a href="#home" className="flex items-center gap-3 group">
          <SpiderLogo />
          <span className="heading-display text-xl text-white group-hover:text-spider-red transition tracking-wider">
            GOURAV.YDV
          </span>
        </a>

        <ul className="hidden md:flex items-center gap-7 text-xs font-mono uppercase tracking-[0.25em]">
          {links.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                onClick={() => sound?.whoosh()}
                className="text-white/60 hover:text-spider-red transition relative group"
              >
                {l.label}
                <span className="absolute left-0 right-0 -bottom-1.5 h-px bg-spider-red scale-x-0 group-hover:scale-x-100 origin-left transition-transform" />
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2 md:gap-3">
          {/* Sound toggle — mutes are persisted in localStorage */}
          <button
            ref={soundRef}
            type="button"
            onClick={() => {
              if (sound?.enabled) {
                sound.pauseBgm();
              } else {
                sound?.playBgm();
              }
            }}
            aria-label={sound?.enabled ? 'Pause music' : 'Play music'}
            className={`group inline-flex items-center justify-center w-9 h-9 border transition ${
              sound?.enabled
                ? 'border-spider-red/60 bg-spider-red/15 text-spider-red'
                : 'border-white/15 bg-transparent text-white/55 hover:border-spider-red/40 hover:text-spider-red'
            }`}
            title={sound?.enabled ? 'Music on — click to pause' : 'Click to play BGM'}
          >
            <SoundIcon on={sound?.enabled} />
          </button>

          {/* Resume download — magnetic + plays a snap on click */}
          <a
            ref={resumeRef}
            href="https://drive.google.com/uc?export=download&id=1J3PptPdF4lKc01OU4s_Rh5lALTb_IP-t"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => sound?.snap()}
            className="group inline-flex items-center gap-1.5 md:gap-2 border border-spider-red/60 bg-spider-red/10 px-3 md:px-4 py-2 font-oswald text-[10px] md:text-xs font-bold uppercase tracking-[0.18em] md:tracking-[0.22em] text-white hover:bg-spider-red hover:text-spider-black transition"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3v12" />
              <path d="m7 10 5 5 5-5" />
              <path d="M5 21h14" />
            </svg>
            Resume
          </a>
        </div>
      </div>

      {/* Konami hint — invites the user to discover Mission Mode. Hidden once it's active. */}
      <KonamiHint hidden={missionMode} />
    </motion.nav>
  );
}

const KONAMI_KEYS = ['↑', '↑', '↓', '↓', '←', '→', '←', '→', 'B', 'A'];

function KonamiHint({ hidden }) {
  return (
    <div
      aria-hidden={hidden}
      className="desktop-only border-t border-spider-red/15 bg-spider-black/40 backdrop-blur-sm overflow-hidden transition-all duration-500"
      style={{
        maxHeight: hidden ? 0 : 44,
        opacity: hidden ? 0 : 1,
      }}
    >
      <div className="max-w-7xl mx-auto px-5 md:px-8 py-2 flex items-center justify-center gap-3 flex-wrap">
        <span className="font-mono text-[10px] uppercase tracking-[0.32em] text-spider-red/85">
          Try this combo to transform —
        </span>
        <span className="flex items-center gap-1">
          {KONAMI_KEYS.map((k, i) => (
            <kbd
              key={i}
              className="inline-flex items-center justify-center min-w-[20px] h-[20px] px-1.5 font-mono text-[10px] font-bold text-spider-red border border-spider-red/50 bg-spider-red/5 rounded-[3px]"
              style={{
                animation: `konami-pulse 2.4s ease-in-out ${i * 120}ms infinite`,
              }}
            >
              {k}
            </kbd>
          ))}
        </span>
      </div>
    </div>
  );
}

function SoundIcon({ on }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 5L6 9H2v6h4l5 4z" />
      {on ? (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M19 5a9 9 0 0 1 0 14" />
        </>
      ) : (
        <>
          <line x1="22" y1="9" x2="16" y2="15" />
          <line x1="16" y1="9" x2="22" y2="15" />
        </>
      )}
    </svg>
  );
}

function SpiderLogo() {
  return (
    <span className="relative inline-flex items-center justify-center" style={{ width: 36, height: 36 }}>
      <span className="absolute inset-0 rounded-full bg-spider-red/40 blur-md animate-pulse-slow" />
      <img
        src="/mask.webp"
        alt="Krrish mask"
        width={32}
        height={32}
        className="relative drop-shadow-[0_0_8px_rgba(255,0,60,0.6)]"
        style={{ objectFit: 'contain', width: 32, height: 32 }}
      />
    </span>
  );
}
