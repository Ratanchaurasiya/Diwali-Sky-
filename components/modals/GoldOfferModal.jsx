'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, Pause, Play, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { useHlsVideo } from '@/hooks/useHlsVideo';

const PROMO_HLS_SRC = '/videos/hls/50g-gold-offer-promo/index.m3u8';

export default function GoldOfferModal({ isOpen, onClose, onBookVisit }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  useHlsVideo(videoRef, PROMO_HLS_SRC, '', { enabled: isOpen });

  useEffect(() => {
    if (!isOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);

    const el = videoRef.current;
    if (el) {
      el.currentTime = 0;
      el.muted = true;
      const rafId = requestAnimationFrame(() => setIsMuted(true));
      const playAttempt = el.play();
      if (playAttempt && typeof playAttempt.catch === 'function') {
        playAttempt.catch(() => {
          setIsPlaying(false);
        });
      }
      return () => {
        cancelAnimationFrame(rafId);
        document.body.style.overflow = prevOverflow;
        window.removeEventListener('keydown', handleKey);
      };
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    const nextMuted = !el.muted;
    el.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[115] bg-[#070305]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="50 Gram Gold Offer promotional video"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[360px] sm:max-w-[400px] rounded-[24px] bg-gradient-to-b from-[#16050b] via-[#0d0407] to-[#080305] border border-[#d4af37]/55 shadow-[0_24px_80px_rgba(0,0,0,0.85),0_0_45px_rgba(212,175,55,0.18)] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Floating Controls */}
        <div className="absolute top-3 inset-x-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
          <div className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-[#d4af37]/45 text-[#fbe79e] text-[10px] font-sans font-bold uppercase tracking-[0.18em]">
            <Sparkles className="w-3 h-3 text-[#d4af37]" />
            <span>24K Fine Gold</span>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause offer video' : 'Play offer video'}
              className="w-9 h-9 rounded-full bg-black/70 backdrop-blur-md border border-white/25 text-white hover:border-[#d4af37] hover:text-[#fbe79e] flex items-center justify-center transition-colors cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current ml-0.5" />}
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute offer video' : 'Mute offer video'}
              className="w-9 h-9 rounded-full bg-black/70 backdrop-blur-md border border-white/25 text-white hover:border-[#d4af37] hover:text-[#fbe79e] flex items-center justify-center transition-colors cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-[#e3c383]" /> : <Volume2 className="w-4 h-4 text-[#e3c383]" />}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close gold offer popup"
              className="w-9 h-9 rounded-full bg-[#d4af37] border border-[#fbe79e]/80 text-[#120608] hover:bg-white hover:border-white flex items-center justify-center transition-colors cursor-pointer shadow-lg"
            >
              <X className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* 9:16 Promotional Video Stage */}
        <div className="relative w-full aspect-[9/16] max-h-[72dvh] bg-black overflow-hidden">
          <video
            ref={videoRef}
            autoPlay
            muted={isMuted}
            loop
            playsInline
            controlsList="nodownload"
            preload="auto"
            onClick={togglePlay}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className="w-full h-full object-contain bg-black cursor-pointer"
          />
        </div>

        {/* Clean Gold Offer Action Bar */}
        <div className="px-4 py-3.5 bg-gradient-to-r from-[#17050c] via-[#220811] to-[#17050c] border-t border-[#d4af37]/30 flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <p className="font-serif text-sm sm:text-[15px] font-semibold text-[#fbe79e] tracking-wide truncate m-0">
              50 GRAM GOLD OFFER
            </p>
            <p className="text-[10px] font-sans uppercase tracking-[0.18em] text-[#d4af37] m-0 mt-0.5">
              24K Fine Gold
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onBookVisit?.();
            }}
            className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#d4af37] to-[#b8860b] hover:from-[#fbe79e] hover:to-[#d4af37] text-[#140608] text-[11px] font-sans font-bold uppercase tracking-[0.14em] transition-all cursor-pointer shadow-md"
          >
            <span>Book Visit</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
