import { useEffect, useState } from 'react';

/**
 * Subscribes to the `data-mission-mode` attribute on <html>. KonamiEasterEgg
 * flips it; any component can read the live state by calling this hook.
 *
 *   const missionMode = useMissionMode();   // boolean
 */
export default function useMissionMode() {
  const [active, setActive] = useState(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.getAttribute('data-mission-mode') === 'on';
  });

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const html = document.documentElement;

    const sync = () =>
      setActive(html.getAttribute('data-mission-mode') === 'on');

    sync();
    const obs = new MutationObserver(sync);
    obs.observe(html, { attributes: true, attributeFilter: ['data-mission-mode'] });
    return () => obs.disconnect();
  }, []);

  return active;
}
