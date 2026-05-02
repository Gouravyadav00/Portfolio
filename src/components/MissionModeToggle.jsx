import useMissionMode from '../hooks/useMissionMode.js';

/**
 * Touch-device-only floating button to engage Mission Mode (Krrish).
 *
 * Hidden on devices with a real hover/pointer (desktop) — those users have the
 * Konami code hint in the navbar. On phones/tablets the Konami arrows can't be
 * typed, so we surface a tap-to-engage affordance pinned to the bottom-right.
 *
 * Dispatches a `krrish:toggle-mission-mode` event that KonamiEasterEgg listens
 * for, so the toggle behaviour stays in one place.
 *
 * Visibility is gated by CSS media query (.touch-only) so we don't have to
 * branch in JS — the matchMedia approach risks SSR/initial-paint mismatches.
 */
export default function MissionModeToggle() {
  const active = useMissionMode();
  const trigger = () => {
    window.dispatchEvent(new Event('krrish:toggle-mission-mode'));
  };
  return (
    <button
      type="button"
      onClick={trigger}
      aria-pressed={active}
      aria-label={active ? 'Disengage Krrish mode' : 'Engage Krrish mode'}
      className={`touch-only fixed bottom-20 right-5 z-[85] items-center justify-center w-14 h-14 rounded-full border-2 ${
        active
          ? 'bg-spider-red border-spider-red text-spider-black'
          : 'bg-spider-black/85 border-spider-red/70 text-spider-red'
      } backdrop-blur-md transition-all`}
      style={{
        boxShadow: active
          ? '0 0 30px rgba(255,0,60,0.85), inset 0 0 12px rgba(0,0,0,0.4)'
          : '0 0 18px rgba(255,0,60,0.5)',
      }}
    >
      <img
        src="/mask.webp"
        alt=""
        width={28}
        height={28}
        className={`select-none ${active ? '' : 'opacity-90'}`}
        style={{ objectFit: 'contain', filter: active ? 'drop-shadow(0 0 6px rgba(0,0,0,0.6))' : 'drop-shadow(0 0 4px rgba(255,0,60,0.7))' }}
        draggable={false}
      />
      <span className="sr-only">{active ? 'Disengage Krrish mode' : 'Engage Krrish mode'}</span>
    </button>
  );
}
