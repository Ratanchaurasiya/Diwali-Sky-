/**
 * Lightweight runtime device & network capability helpers for mobile-first performance.
 */
export function isTouchViewport() {
  if (typeof window === 'undefined') return false;
  return (
    window.innerWidth < 768 ||
    Boolean(window.matchMedia?.('(pointer: coarse)')?.matches)
  );
}

export function prefersReducedMotionQuery() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
}

export function isConstrainedDeviceOrNetwork() {
  if (typeof navigator === 'undefined') return false;
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (conn?.saveData) return true;
  if (conn?.effectiveType && ['slow-2g', '2g', '3g'].includes(conn.effectiveType)) {
    return true;
  }
  if (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2) {
    return true;
  }
  if (
    typeof navigator.hardwareConcurrency === 'number' &&
    navigator.hardwareConcurrency <= 4 &&
    isTouchViewport()
  ) {
    return true;
  }
  return false;
}
