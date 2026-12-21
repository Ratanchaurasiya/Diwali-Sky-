'use client';

import { useEffect } from 'react';

/**
 * Attaches an HLS (.m3u8) stream to a <video> element using native Safari HLS
 * when supported, or dynamically loaded hls.js on MSE-capable browsers,
 * with automatic fallback to an MP4 source if HLS is unavailable.
 */
export function useHlsVideo(
  videoRef,
  hlsSrc,
  fallbackSrc = '',
  { enabled = true, onReady } = {}
) {
  useEffect(() => {
    if (!enabled || !hlsSrc) return undefined;
    const videoEl = videoRef.current;
    if (!videoEl) return undefined;

    let cancelled = false;
    let hlsInstance = null;

    const assignFallback = () => {
      if (cancelled || !fallbackSrc) return;
      if (videoEl.getAttribute('src') !== fallbackSrc) {
        videoEl.src = fallbackSrc;
        videoEl.load();
      }
    };

    if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
      videoEl.src = hlsSrc;
      onReady?.();
      return () => {
        cancelled = true;
      };
    }

    import('hls.js')
      .then(({ default: Hls }) => {
        if (cancelled || !videoRef.current) return;

        if (!Hls.isSupported()) {
          assignFallback();
          return;
        }

        hlsInstance = new Hls({
          enableWorker: true,
          lowLatencyMode: false,
          backBufferLength: 30,
        });

        hlsInstance.on(Hls.Events.MANIFEST_PARSED, () => {
          onReady?.();
        });

        hlsInstance.on(Hls.Events.ERROR, (_event, data) => {
          if (data?.fatal) {
            hlsInstance?.destroy();
            hlsInstance = null;
            assignFallback();
          }
        });

        hlsInstance.loadSource(hlsSrc);
        hlsInstance.attachMedia(videoEl);
      })
      .catch(() => {
        assignFallback();
      });

    return () => {
      cancelled = true;
      if (hlsInstance) {
        hlsInstance.destroy();
        hlsInstance = null;
      }
    };
  }, [videoRef, hlsSrc, fallbackSrc, enabled, onReady]);
}
