import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export function useScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.replace(/^#/, '');
      let attempts = 0;
      let timerId = null;

      const scrollToTarget = () => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        attempts += 1;
        if (attempts < 10) {
          timerId = window.setTimeout(scrollToTarget, 60);
        }
      };

      const rafId = requestAnimationFrame(scrollToTarget);
      return () => {
        cancelAnimationFrame(rafId);
        if (timerId !== null) window.clearTimeout(timerId);
      };
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
    return undefined;
  }, [pathname, hash]);
}
