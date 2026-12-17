'use client';

import { useEffect, useState } from 'react';
import { isTouchViewport } from '@/utils/deviceCapabilities';

/**
 * Hydration-safe touch viewport detector.
 * Starts false on SSR and initial client render, then syncs on mount and resize.
 */
export function useIsTouchViewport() {
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    const update = () => {
      setIsTouch(isTouchViewport());
    };
    update();
    window.addEventListener('resize', update, { passive: true });
    return () => window.removeEventListener('resize', update);
  }, []);

  return isTouch;
}
