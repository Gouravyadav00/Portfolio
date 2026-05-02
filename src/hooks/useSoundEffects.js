import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Single source of truth for the site's audio.
 * Owns one shared <audio> element pointed at /bgm.mp3 — both the navbar
 * speaker toggle and the Konami Mission Mode read/write through this hook.
 *
 *   sound.enabled        — boolean, mirrors BGM playing state (persisted)
 *   sound.setEnabled(v)  — direct setter, doesn't trigger audio (use playBgm/pauseBgm)
 *   sound.playBgm()      — start /bgm.mp3 (loop), flips enabled = true
 *   sound.pauseBgm()     — stop, flips enabled = false
 *
 * Keeps `whoosh` / `snap` as no-ops so existing call sites don't crash —
 * the synthesized SFX were the "pip alarm" the user complained about and are
 * intentionally muted.
 */
const SOUND_KEY = 'kr_sound';

export default function useSoundEffects() {
  const [enabled, setEnabled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem(SOUND_KEY) === '1';
  });

  const bgmRef = useRef(null);

  // Create the audio element exactly once
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (bgmRef.current) return;
    const a = new Audio('/bgm.mp3');
    a.loop = true;
    a.preload = 'none';
    a.volume = 0.6;
    bgmRef.current = a;
  }, []);

  // Persist enabled state
  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(SOUND_KEY, enabled ? '1' : '0');
  }, [enabled]);

  const playBgm = useCallback(() => {
    const a = bgmRef.current;
    if (!a) return;
    a.volume = 0.6;
    try {
      const p = a.play();
      if (p && typeof p.catch === 'function') {
        p.catch((err) => {
          // Browsers sometimes block the first play() if autoplay heuristics
          // haven't promoted us yet. Retry once on the next tick.
          setTimeout(() => a.play().catch(() => {}), 60);
          // eslint-disable-next-line no-console
          console.warn('[Krrish BGM] play refused, retrying:', err?.name);
        });
      }
    } catch (e) {
      /* swallow — handled by promise catch above */
    }
    setEnabled(true);
  }, []);

  const pauseBgm = useCallback(() => {
    const a = bgmRef.current;
    if (!a) return;
    a.pause();
    setEnabled(false);
  }, []);

  // Legacy no-op stubs — kept so old callers don't error out
  const noop = useCallback(() => {}, []);

  return {
    enabled,
    setEnabled,
    playBgm,
    pauseBgm,
    whoosh: noop,
    snap: noop,
    setHum: noop,
  };
}
