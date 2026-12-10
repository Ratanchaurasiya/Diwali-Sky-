import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Play,
  Pause,
  ExternalLink,
  Film,
  Home,
  Clock,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  X,
} from 'lucide-react';
import { MotionCard } from './MotionPrimitives';
import { PROJECT_INFO } from '../data/diwaliSkyzData';

function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const totalSeconds = Math.round(seconds);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function FullscreenVideoModal({ videoKey, onClose }) {
  const modalRef = useRef(null);
  const videoRef = useRef(null);
  const wasNativeFsRef = useRef(false);
  const savedScrollYRef = useRef(typeof window !== 'undefined' ? window.scrollY : 0);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isNativeFs, setIsNativeFs] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const isSample = videoKey === 'sample';
  const title = isSample ? '3 BHK Sample House' : 'Official Project Video';

  const handleClose = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!videoKey) return undefined;

    savedScrollYRef.current = window.scrollY;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const container = modalRef.current;
    if (container && typeof container.requestFullscreen === 'function') {
      const fsPromise = container.requestFullscreen();
      if (fsPromise && typeof fsPromise.catch === 'function') {
        fsPromise.catch(() => {});
      }
    }

    const handleFullscreenChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsNativeFs(active);
      if (active) {
        wasNativeFsRef.current = true;
      } else if (wasNativeFsRef.current) {
        wasNativeFsRef.current = false;
        onClose();
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
      requestAnimationFrame(() => {
        window.scrollTo({ top: savedScrollYRef.current, behavior: 'auto' });
      });
    };
  }, [videoKey, onClose, handleClose]);

  useEffect(() => {
    if (!isSample) return;
    const el = videoRef.current;
    if (!el) return;

    el.muted = false;
    setIsMuted(false);
    const playAttempt = el.play();
    if (playAttempt && typeof playAttempt.catch === 'function') {
      playAttempt.catch(() => {
        // Fallback to muted autoplay if browser restricts unmuted playback
        el.muted = true;
        setIsMuted(true);
        el.play().catch(() => {
          setIsPlaying(false);
        });
      });
    }
  }, [isSample, videoKey]);

  const toggleNativeFullscreen = () => {
    const container = modalRef.current;
    if (!container) return;

    if (document.fullscreenElement) {
      wasNativeFsRef.current = false;
      document.exitFullscreen?.().catch(() => {});
      return;
    }

    if (typeof container.requestFullscreen === 'function') {
      container.requestFullscreen().catch(() => {});
    } else if (isSample && videoRef.current?.webkitEnterFullscreen) {
      videoRef.current.webkitEnterFullscreen();
    }
  };

  const togglePlayPause = () => {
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

  const handleSeek = (e) => {
    const el = videoRef.current;
    if (!el) return;
    const nextTime = Number(e.target.value);
    el.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  if (!videoKey || typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} fullscreen player`}
      className="fixed inset-0 z-[120] w-screen h-[100dvh] bg-black flex items-center justify-center overflow-hidden select-none"
    >
      {/* Top Floating Bar — Clear Close (×) & Native Fullscreen Controls */}
      <div className="fixed top-0 inset-x-0 z-30 flex items-center justify-between gap-3 px-4 sm:px-6 py-3 sm:py-4 bg-gradient-to-b from-black/85 via-black/45 to-transparent pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-2.5 min-w-0">
          <span className="px-3 py-1 rounded-full bg-[#22233b]/90 border border-[#c49a52]/50 text-[#e3c383] text-[10px] sm:text-[11px] font-sans font-bold uppercase tracking-[0.2em] truncate">
            {title}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleNativeFullscreen}
            aria-label={isNativeFs ? 'Exit browser fullscreen' : 'Enter browser fullscreen'}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#22233b]/90 border border-white/25 text-white hover:bg-[#c49a52] hover:border-[#c49a52] flex items-center justify-center transition-colors cursor-pointer shadow-lg"
          >
            {isNativeFs ? <Minimize2 className="w-4 h-4 sm:w-5 sm:h-5" /> : <Maximize2 className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close fullscreen video"
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#c49a52] border border-[#e3c383] text-white hover:bg-white hover:text-[#16182c] hover:border-white flex items-center justify-center transition-colors cursor-pointer shadow-lg"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>
      </div>

      {/* Aspect-Ratio Preserving Fullscreen Video Stage */}
      {isSample ? (
        <div className="relative w-full h-full flex items-center justify-center bg-black">
          <video
            ref={videoRef}
            src={PROJECT_INFO.media.sampleHouseLocalUrl}
            poster="/images/interior-living-dining.webp"
            autoPlay
            loop
            playsInline
            muted={isMuted}
            onClick={togglePlayPause}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
            onVolumeChange={(e) => setIsMuted(e.currentTarget.muted || e.currentTarget.volume === 0)}
            className="w-full h-full max-w-full max-h-full object-contain bg-black cursor-pointer"
          />

          {/* Bottom Custom Playback & Audio Bar for Sample House Video */}
          <div className="fixed bottom-0 inset-x-0 z-30 px-4 sm:px-8 pt-10 pb-5 sm:pb-6 bg-gradient-to-t from-black/90 via-black/55 to-transparent flex flex-col gap-3">
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.1}
              value={Math.min(currentTime, duration || 100)}
              onChange={handleSeek}
              aria-label="Seek video position"
              className="w-full h-1.5 accent-[#c49a52] cursor-pointer rounded-full"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={togglePlayPause}
                  aria-label={isPlaying ? 'Pause video' : 'Play video'}
                  className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full bg-[#c49a52] hover:bg-[#9e7839] text-white text-xs font-sans font-semibold uppercase tracking-[0.15em] transition-colors cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Play</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#22233b]/90 border border-white/25 hover:border-[#c49a52] text-white text-xs font-sans font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer"
                >
                  {isMuted ? (
                    <>
                      <VolumeX className="w-4 h-4 text-[#e3c383]" />
                      <span>Unmute</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4 text-[#e3c383]" />
                      <span>Mute</span>
                    </>
                  )}
                </button>

                <span className="text-xs font-sans text-white/80 tabular-nums ml-1">
                  {formatDuration(currentTime)} / {formatDuration(duration)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs font-sans font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Exit</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative w-full h-full flex items-center justify-center bg-black">
          <div className="relative w-full max-w-[177.78vh] h-full max-h-[56.25vw] bg-black flex items-center justify-center">
            <iframe
              title="Official Project Video — Fullscreen Player"
              src={PROJECT_INFO.media.projectVideoEmbedUrl}
              className="w-full h-full border-0 bg-black"
              allow="autoplay; fullscreen"
              allowFullScreen
            />
            {/* Guard Drive's built-in top-right pop-out icon so it does not open a new browser tab */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close fullscreen video"
              title="Exit Fullscreen"
              className="absolute top-2.5 right-2.5 z-20 w-12 h-12 rounded-full bg-[#22233b]/95 border border-[#c49a52]/70 text-white hover:bg-[#c49a52] flex items-center justify-center shadow-lg cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}

function OfficialProjectVideoRow({
  isActive,
  onPlay,
  onPause,
  onOpenFullscreen,
  onVisibilityChange,
}) {
  const rowRef = useRef(null);

  useEffect(() => {
    const node = rowRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          onVisibilityChange('drone', entry.intersectionRatio);
        }
      },
      { threshold: [0, 0.15, 0.35, 0.55, 0.75] }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [onVisibilityChange]);

  const handleTogglePlay = () => {
    if (isActive) {
      onPause('drone');
    } else {
      onPlay('drone');
    }
  };

  return (
    <MotionCard
      as="article"
      delay={0.05}
      hoverY={-3}
      className="bg-white border border-[#d8deeb] rounded-[20px] p-4 sm:p-6 lg:p-7 shadow-sm transition-colors hover:border-[#c49a52]/80"
    >
      <div ref={rowRef} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Left: Independent Cinema Frame & Thumbnail */}
        <div className="lg:col-span-7 relative aspect-[16/9] w-full rounded-[14px] overflow-hidden bg-[#16182c]">
          {!isActive ? (
            <div className="relative w-full h-full group">
              <img
                src="/images/aerial-two-towers.webp"
                alt="DIWALI SKYZ Official Project Video aerial twin-tower thumbnail at Vaishnodevi Circle"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover opacity-85 group-hover:opacity-70 group-hover:scale-[1.03] transition-all duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#16182c]/70 via-[#16182c]/15 to-transparent pointer-events-none" />

              <div className="absolute top-4 left-4 right-16 flex items-center justify-between gap-2 pointer-events-none">
                <span className="px-3 py-1 rounded-full bg-[#22233b]/85 backdrop-blur-md border border-white/15 text-[#e3c383] text-[10px] font-sans font-bold uppercase tracking-[0.2em]">
                  Drone Presentation
                </span>
                <span className="px-3 py-1 rounded-full bg-[#22233b]/85 backdrop-blur-md border border-white/15 text-white text-[11px] font-sans font-medium">
                  Aerial Film
                </span>
              </div>

              <button
                type="button"
                onClick={() => onOpenFullscreen('drone')}
                aria-label="Open Official Project Video in fullscreen"
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[76px] h-[76px] sm:w-[92px] sm:h-[92px] rounded-full bg-[#22233b]/55 backdrop-blur-md grid place-items-center text-white transition-transform duration-300 group-hover:scale-105 cursor-pointer border-0"
              >
                <span className="absolute -inset-3 rounded-full border border-[#e3c383]/50 animate-play-ring pointer-events-none" />
                <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-white stroke-none ml-1" />
              </button>
            </div>
          ) : (
            <iframe
              title="Official Project Video — Aerial Twin-Tower Film"
              src={PROJECT_INFO.media.projectVideoEmbedUrl}
              className="w-full h-full border-0 bg-[#16182c]"
              allow="autoplay; fullscreen"
              allowFullScreen
            />
          )}

          {/* Top-Right Fullscreen Circle Trigger (intercepts Drive pop-out button when active) */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenFullscreen('drone');
            }}
            aria-label="Open Official Project Video in fullscreen"
            title="Fullscreen View"
            className="absolute top-2.5 right-2.5 z-20 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#16182c]/90 backdrop-blur-md border border-[#e3c383]/60 text-white hover:bg-[#c49a52] hover:border-[#c49a52] flex items-center justify-center transition-colors shadow-lg cursor-pointer"
          >
            <Maximize2 className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
          </button>
        </div>

        {/* Right: Editorial Details & Independent Controls */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-6 px-1 sm:px-2 lg:px-0">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-[11px] font-sans font-bold uppercase tracking-[0.22em] text-[#c49a52]">
                <span className="w-6 h-6 rounded-full bg-[#eef2f9] border border-[#d8deeb] text-[#22233b] inline-flex items-center justify-center text-[10px] tracking-normal">
                  01
                </span>
                Drone Film
              </span>
              <span className="text-[11px] font-sans font-semibold uppercase tracking-[0.14em] text-[#646b86]">
                {isActive ? 'Player Active' : 'Aerial View'}
              </span>
            </div>

            <h3 className="font-serif font-semibold text-[clamp(26px,2.8vw,36px)] leading-[1.1] text-[#181a2f] m-0">
              Official Project Video
            </h3>

            <p className="text-sm sm:text-[15px] text-[#4b516b] leading-relaxed m-0">
              Soar over Tower A and Tower B at Vaishnodevi Circle to experience the twin-tower elevation, 80 ft. landscaped open courtyard, and direct S.P. Ring Road connectivity.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {['Twin Towers A & B', '80 Ft. Open Space', 'Vaishnodevi Circle'].map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full bg-[#f3f5fa] border border-[#d8deeb] text-[11px] font-medium text-[#393d58]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-5 border-t border-[#d8deeb] flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-pressed={isActive}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-[0.15em] transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#f3f5fa] text-[#181a2f] border border-[#c49a52] hover:bg-[#22233b] hover:text-white'
                  : 'bg-[#22233b] text-white border border-[#22233b] hover:bg-[#c49a52] hover:border-[#c49a52]'
              }`}
            >
              {isActive ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause Video</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Play Video</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onOpenFullscreen('drone')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#d8deeb] bg-[#f3f5fa] hover:border-[#c49a52] text-xs font-semibold text-[#181a2f] transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#c49a52]" />
              <span>Fullscreen</span>
            </button>

            <a
              href={PROJECT_INFO.media.projectVideoShortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#d8deeb] bg-[#f3f5fa] hover:border-[#c49a52] text-xs font-semibold text-[#181a2f] transition-colors"
            >
              <Film className="w-3.5 h-3.5 text-[#c49a52]" />
              <span>Drone Link</span>
              <ExternalLink className="w-3 h-3 text-[#c49a52]" />
            </a>
          </div>
        </div>
      </div>
    </MotionCard>
  );
}

function SampleHouseVideoRow({
  isActive,
  onPlay,
  onPause,
  onOpenFullscreen,
  onVisibilityChange,
}) {
  const rowRef = useRef(null);
  const videoRef = useRef(null);
  const programmaticPauseRef = useRef(false);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [durationLabel, setDurationLabel] = useState('1:14');

  useEffect(() => {
    const node = rowRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          onVisibilityChange('sample', entry.intersectionRatio);
        }
      },
      { threshold: [0, 0.15, 0.35, 0.55, 0.75] }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [onVisibilityChange]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    if (isActive) {
      el.muted = isMuted;
      if (el.paused) {
        const playPromise = el.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }
      }
    } else if (!el.paused) {
      programmaticPauseRef.current = true;
      el.pause();
    }
  }, [isActive, isMuted]);

  const handleTogglePlay = () => {
    const el = videoRef.current;
    if (!el) return;

    if (!isActive || el.paused) {
      onPlay('sample');
      el.play().catch(() => {});
    } else {
      onPause('sample');
      el.pause();
    }
  };

  const handleToggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    const nextMuted = !el.muted;
    el.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleLoadedMetadata = (e) => {
    const formatted = formatDuration(e.currentTarget.duration);
    if (formatted !== '0:00') {
      setDurationLabel(formatted);
    }
  };

  return (
    <MotionCard
      as="article"
      delay={0.08}
      hoverY={-3}
      className="bg-white border border-[#d8deeb] rounded-[20px] p-4 sm:p-6 lg:p-7 shadow-sm transition-colors hover:border-[#c49a52]/80"
    >
      <div ref={rowRef} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Desktop Right / Mobile Top: Independent Cinema Video Player & Thumbnail */}
        <div className="lg:col-span-7 lg:order-2 relative aspect-[16/9] w-full rounded-[14px] overflow-hidden bg-[#16182c]">
          <video
            ref={videoRef}
            src={PROJECT_INFO.media.sampleHouseLocalUrl}
            poster="/images/interior-living-dining.webp"
            preload="auto"
            muted={isMuted}
            controls={hasPlayedOnce}
            loop
            playsInline
            onLoadedMetadata={handleLoadedMetadata}
            onPlay={() => {
              setHasPlayedOnce(true);
              setIsPlaying(true);
              if (!isActive) {
                onPlay('sample');
              }
            }}
            onPause={() => {
              setIsPlaying(false);
              if (programmaticPauseRef.current) {
                programmaticPauseRef.current = false;
                return;
              }
              if (isActive) {
                onPause('sample');
              }
            }}
            onVolumeChange={(e) => setIsMuted(e.currentTarget.muted || e.currentTarget.volume === 0)}
            className="w-full h-full object-contain bg-[#16182c]"
          />

          {!hasPlayedOnce && (
            <div className="absolute inset-0 group">
              <img
                src="/images/interior-living-dining.webp"
                alt="DIWALI SKYZ 3 BHK Sample House living and dining tour thumbnail"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover opacity-85 group-hover:opacity-70 group-hover:scale-[1.03] transition-all duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#16182c]/70 via-[#16182c]/15 to-transparent pointer-events-none" />

              <div className="absolute top-4 left-4 right-16 flex items-center justify-between gap-2 pointer-events-none">
                <span className="px-3 py-1 rounded-full bg-[#22233b]/85 backdrop-blur-md border border-white/15 text-[#e3c383] text-[10px] font-sans font-bold uppercase tracking-[0.2em]">
                  Sample Flat Tour
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#22233b]/85 backdrop-blur-md border border-white/15 text-white text-[11px] font-sans font-semibold tabular-nums">
                  <Clock className="w-3 h-3 text-[#c49a52]" />
                  <span>{durationLabel}</span>
                </span>
              </div>

              <button
                type="button"
                onClick={() => onOpenFullscreen('sample')}
                aria-label="Open 3 BHK Sample House video in fullscreen"
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[76px] h-[76px] sm:w-[92px] sm:h-[92px] rounded-full bg-[#22233b]/55 backdrop-blur-md grid place-items-center text-white transition-transform duration-300 group-hover:scale-105 cursor-pointer border-0"
              >
                <span className="absolute -inset-3 rounded-full border border-[#e3c383]/50 animate-play-ring pointer-events-none" />
                <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-white stroke-none ml-1" />
              </button>
            </div>
          )}

          {/* Top-Right Fullscreen Circle Trigger */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenFullscreen('sample');
            }}
            aria-label="Open 3 BHK Sample House video in fullscreen"
            title="Fullscreen View"
            className="absolute top-2.5 right-2.5 z-20 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#16182c]/90 backdrop-blur-md border border-[#e3c383]/60 text-white hover:bg-[#c49a52] hover:border-[#c49a52] flex items-center justify-center transition-colors shadow-lg cursor-pointer"
          >
            <Maximize2 className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
          </button>
        </div>

        {/* Desktop Left / Mobile Bottom: Editorial Details & Independent Controls */}
        <div className="lg:col-span-5 lg:order-1 flex flex-col justify-between gap-6 px-1 sm:px-2 lg:px-0">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-[11px] font-sans font-bold uppercase tracking-[0.22em] text-[#c49a52]">
                <span className="w-6 h-6 rounded-full bg-[#eef2f9] border border-[#d8deeb] text-[#22233b] inline-flex items-center justify-center text-[10px] tracking-normal">
                  02
                </span>
                Sample Flat Tour
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-sans font-semibold uppercase tracking-[0.14em] text-[#646b86] tabular-nums">
                <Clock className="w-3.5 h-3.5 text-[#c49a52]" />
                <span>{durationLabel}</span>
              </span>
            </div>

            <h3 className="font-serif font-semibold text-[clamp(26px,2.8vw,36px)] leading-[1.1] text-[#181a2f] m-0">
              3 BHK Sample House
            </h3>

            <p className="text-sm sm:text-[15px] text-[#4b516b] leading-relaxed m-0">
              Step inside the actual ready-to-move 260 Sq. Yd. 3 BHK residence featuring sunlit living and dining spaces, three master suites, kitchen, and extra-large balcony.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {['260 Sq. Yd.', '3 Master Bedrooms', 'Ready-to-Move'].map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full bg-[#f3f5fa] border border-[#d8deeb] text-[11px] font-medium text-[#393d58]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-5 border-t border-[#d8deeb] flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-pressed={isPlaying}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-[0.15em] transition-colors cursor-pointer ${
                isPlaying
                  ? 'bg-[#f3f5fa] text-[#181a2f] border border-[#c49a52] hover:bg-[#22233b] hover:text-white'
                  : 'bg-[#22233b] text-white border border-[#22233b] hover:bg-[#c49a52] hover:border-[#c49a52]'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause Video</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Play Video</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              aria-pressed={!isMuted}
              aria-label={isMuted ? 'Unmute 3 BHK Sample House video' : 'Mute 3 BHK Sample House video'}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#d8deeb] bg-[#f3f5fa] hover:border-[#c49a52] text-xs font-semibold text-[#181a2f] transition-colors cursor-pointer"
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-[#c49a52]" />
                  <span>Unmute</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#c49a52]" />
                  <span>Mute</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onOpenFullscreen('sample')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#d8deeb] bg-[#f3f5fa] hover:border-[#c49a52] text-xs font-semibold text-[#181a2f] transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#c49a52]" />
              <span>Fullscreen</span>
            </button>

            <a
              href={PROJECT_INFO.media.sampleHouseShortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#d8deeb] bg-[#f3f5fa] hover:border-[#c49a52] text-xs font-semibold text-[#181a2f] transition-colors"
            >
              <Home className="w-3.5 h-3.5 text-[#c49a52]" />
              <span>Sample Flat Link</span>
              <ExternalLink className="w-3 h-3 text-[#c49a52]" />
            </a>
          </div>
        </div>
      </div>
    </MotionCard>
  );
}

export default function VideoShowcaseSection() {
  const [activePlayingId, setActivePlayingId] = useState(null);
  const [fullscreenVideoKey, setFullscreenVideoKey] = useState(null);
  const visibilityRef = useRef({ drone: 0, sample: 0 });
  const manuallyPausedRef = useRef({ drone: false, sample: false });

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

  const handlePlay = useCallback((id) => {
    manuallyPausedRef.current[id] = false;
    setActivePlayingId(id);
  }, []);

  const handlePause = useCallback((id) => {
    manuallyPausedRef.current[id] = true;
    setActivePlayingId((prev) => (prev === id ? null : prev));
  }, []);

  const handleOpenFullscreen = useCallback((id) => {
    setActivePlayingId(null);
    setFullscreenVideoKey(id);
  }, []);

  const handleCloseFullscreen = useCallback(() => {
    setFullscreenVideoKey(null);
  }, []);

  const handleVisibilityChange = useCallback(
    (id, ratio) => {
      visibilityRef.current[id] = ratio;
      if (ratio < 0.1) {
        manuallyPausedRef.current[id] = false;
      }

      if (prefersReducedMotion || fullscreenVideoKey) return;

      const { drone, sample } = visibilityRef.current;

      if (drone < 0.15 && sample < 0.15) {
        setActivePlayingId(null);
        return;
      }

      setActivePlayingId((current) => {
        if (current === 'drone' && drone >= 0.35 && !manuallyPausedRef.current.drone) {
          if (sample >= 0.55 && sample > drone + 0.15 && !manuallyPausedRef.current.sample) {
            return 'sample';
          }
          return 'drone';
        }
        if (current === 'sample' && sample >= 0.35 && !manuallyPausedRef.current.sample) {
          if (drone >= 0.55 && drone > sample + 0.15 && !manuallyPausedRef.current.drone) {
            return 'drone';
          }
          return 'sample';
        }

        if (drone >= 0.35 && drone >= sample && !manuallyPausedRef.current.drone) {
          return 'drone';
        }
        if (sample >= 0.35 && sample > drone && !manuallyPausedRef.current.sample) {
          return 'sample';
        }
        return current && visibilityRef.current[current] < 0.15 ? null : current;
      });
    },
    [prefersReducedMotion, fullscreenVideoKey]
  );

  return (
    <section id="videos" className="py-20 sm:py-28 relative bg-[#f3f5fa] border-t border-[#d8deeb]">
      <div className="w-[min(1200px,calc(100%-32px))] sm:w-[min(1200px,calc(100%-48px))] mx-auto space-y-10 sm:space-y-14">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="editorial-eyebrow text-[12px] font-sans font-bold uppercase tracking-[0.24em] text-[#c49a52]">
              Discover Diwali Skyz
            </span>
            <h2 className="font-serif font-semibold text-[clamp(36px,4.6vw,58px)] leading-[1.05] text-[#181a2f] mt-3.5 mb-0">
              A closer look at <em className="italic text-[#c49a52] font-medium">your future home</em>
            </h2>
          </div>
          <p className="max-w-[440px] text-[#4b516b] text-sm sm:text-base m-0 leading-relaxed">
            Explore the twin-tower architecture, central landscaped open space, and actual 3 BHK sample house lifestyle waiting for you.
          </p>
        </div>

        {/* Alternating Editorial Split Video Rows */}
        <div className="space-y-7 sm:space-y-9">
          <OfficialProjectVideoRow
            isActive={activePlayingId === 'drone'}
            onPlay={handlePlay}
            onPause={handlePause}
            onOpenFullscreen={handleOpenFullscreen}
            onVisibilityChange={handleVisibilityChange}
          />
          <SampleHouseVideoRow
            isActive={activePlayingId === 'sample'}
            onPlay={handlePlay}
            onPause={handlePause}
            onOpenFullscreen={handleOpenFullscreen}
            onVisibilityChange={handleVisibilityChange}
          />
        </div>
      </div>

      <FullscreenVideoModal
        videoKey={fullscreenVideoKey}
        onClose={handleCloseFullscreen}
      />
    </section>
  );
}
