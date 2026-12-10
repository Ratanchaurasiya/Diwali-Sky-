import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Compass,
  ExternalLink,
  Loader2,
  Maximize2,
  Minimize2,
  Move,
  RotateCcw,
  ZoomIn,
} from 'lucide-react';
import { ScrollScaleFrame } from './MotionPrimitives';
import { PROJECT_INFO } from '../data/diwaliSkyzData';

export default function VirtualTour360Section() {
  const viewerContainerRef = useRef(null);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isModalFullscreen, setIsModalFullscreen] = useState(false);
  const [resetCounter, setResetCounter] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const isFullscreen = isNativeFullscreen || isModalFullscreen;

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsNativeFullscreen(document.fullscreenElement === viewerContainerRef.current);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    if (!isModalFullscreen) return undefined;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsModalFullscreen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isModalFullscreen]);

  useEffect(() => {
    if (!isLoading) return undefined;
    const timeoutId = window.setTimeout(() => {
      setHasError(true);
      setIsLoading(false);
    }, 15000);

    return () => window.clearTimeout(timeoutId);
  }, [isLoading, resetCounter]);

  const handleResetView = () => {
    setHasError(false);
    setIsLoading(true);
    setResetCounter((prev) => prev + 1);
  };

  const handleToggleFullscreen = async () => {
    if (isNativeFullscreen) {
      if (document.exitFullscreen) {
        await document.exitFullscreen().catch(() => {});
      }
      return;
    }

    if (isModalFullscreen) {
      setIsModalFullscreen(false);
      return;
    }

    const container = viewerContainerRef.current;
    if (container && typeof container.requestFullscreen === 'function') {
      try {
        await container.requestFullscreen();
        return;
      } catch {
        // Fallback to CSS fullscreen modal for browsers (e.g. iOS Safari) that restrict element fullscreen
      }
    }
    setIsModalFullscreen(true);
  };

  return (
    <section
      id="virtual-tour"
      className="py-20 sm:py-28 relative bg-white border-t border-[#d8deeb]"
    >
      <div className="w-[min(1200px,calc(100%-32px))] sm:w-[min(1200px,calc(100%-48px))] mx-auto space-y-10 sm:space-y-12">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="editorial-eyebrow text-[12px] font-sans font-bold uppercase tracking-[0.24em] text-[#c49a52]">
              Interactive Panorama
            </span>
            <h2 className="font-serif font-semibold text-[clamp(36px,4.6vw,58px)] leading-[1.05] text-[#181a2f] mt-3.5 mb-0">
              Explore Diwali Skyz <em className="italic text-[#c49a52] font-medium">in 360°</em>
            </h2>
            <p className="text-[#4b516b] text-sm sm:text-base mt-4 mb-0 leading-relaxed max-w-[600px]">
              Look around the actual Diwali Skyz frontage and Vaishnodevi Circle surroundings in an interactive Google Street View panorama. Drag to rotate 360°, zoom in or out, and inspect the neighbourhood firsthand.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={PROJECT_INFO.media.streetViewTourUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#22233b] hover:bg-[#c49a52] text-white text-xs font-semibold uppercase tracking-[0.15em] transition-colors shadow-sm"
            >
              <Compass className="w-4 h-4 text-[#e3c383]" />
              <span>Explore 360° View</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Full-Width Immersive Street View Card with Scroll Scale */}
        <ScrollScaleFrame className="bg-[#f3f5fa] border border-[#d8deeb] rounded-[20px] p-3 sm:p-4 lg:p-5 shadow-sm space-y-4">
          <div
            ref={viewerContainerRef}
            className={
              isModalFullscreen
                ? 'fixed inset-0 z-[150] bg-[#16182c] flex flex-col'
                : 'relative w-full h-[380px] sm:h-[480px] lg:h-[560px] rounded-[14px] overflow-hidden bg-[#16182c]'
            }
          >
            {isModalFullscreen && (
              <div className="flex items-center justify-between px-4 py-3 bg-[#16182c] border-b border-[#2d3052] text-white shrink-0">
                <div className="flex items-center gap-2 text-xs font-sans uppercase tracking-[0.16em] text-[#e3c383]">
                  <Compass className="w-4 h-4 text-[#c49a52]" />
                  <span>Explore Diwali Skyz in 360°</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalFullscreen(false)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#22233b] hover:bg-[#c49a52] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span>Exit Fullscreen</span>
                </button>
              </div>
            )}

            {!hasError && (
              <iframe
                key={resetCounter}
                title="Explore Diwali Skyz in 360° — Interactive Google Maps Street View"
                src={PROJECT_INFO.media.streetViewEmbedUrl}
                loading="eager"
                allowFullScreen
                allow="accelerometer; gyroscope; fullscreen"
                referrerPolicy="strict-origin-when-cross-origin"
                onLoad={() => {
                  setIsLoading(false);
                  setHasError(false);
                }}
                onError={() => {
                  setIsLoading(false);
                  setHasError(true);
                }}
                className="w-full h-full border-0 flex-1 touch-pan-x touch-pan-y"
              />
            )}

            {/* Initialization Loading Indicator */}
            {isLoading && !hasError && (
              <div
                role="status"
                aria-live="polite"
                className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#16182c]/95 text-white px-6 text-center pointer-events-none"
              >
                <div className="w-12 h-12 rounded-full border border-[#c49a52]/40 bg-[#22233b] grid place-items-center">
                  <Loader2 className="w-5 h-5 text-[#e3c383] animate-spin" />
                </div>
                <div>
                  <p className="font-serif text-xl font-medium text-white m-0">
                    Loading 360° Street View...
                  </p>
                  <p className="text-xs font-sans text-[#cdd3e4] mt-1 mb-0">
                    Preparing interactive Google Maps panorama for Diwali Skyz
                  </p>
                </div>
              </div>
            )}

            {/* Fallback State if Embedded Panorama Fails to Load */}
            {hasError && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-[#16182c] text-white px-6 text-center">
                <div className="w-12 h-12 rounded-full border border-[#c49a52]/40 bg-[#22233b] grid place-items-center">
                  <AlertTriangle className="w-5 h-5 text-[#e3c383]" />
                </div>
                <div className="max-w-md space-y-1.5">
                  <h3 className="font-serif text-2xl font-medium text-white m-0">
                    Interactive 360° Panorama Unavailable Here
                  </h3>
                  <p className="text-xs sm:text-sm text-[#cdd3e4] m-0 leading-relaxed">
                    Your browser or network restricted the embedded Google Street View frame. Open the exact 360° panorama directly in Google Maps or retry loading.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <a
                    href={PROJECT_INFO.media.streetViewTourUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#c49a52] hover:bg-[#9e7839] text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
                  >
                    <Compass className="w-4 h-4" />
                    <span>Open in Google Maps</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={handleResetView}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-white/25 hover:border-[#e3c383] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Retry Embed</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Interactive Controls & Guidance Footer Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-1 pt-1">
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#4b516b]">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#d8deeb] font-medium">
                <Move className="w-3.5 h-3.5 text-[#c49a52]" />
                <span>Drag to rotate 360°</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#d8deeb] font-medium">
                <ZoomIn className="w-3.5 h-3.5 text-[#c49a52]" />
                <span>Scroll or + / &minus; to zoom</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#d8deeb] font-medium text-[#646b86]">
                <Compass className="w-3.5 h-3.5 text-[#c49a52]" />
                <span>Vaishnodevi Circle Frontage</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleResetView}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#d8deeb] bg-white hover:border-[#c49a52] text-xs font-semibold text-[#181a2f] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#c49a52]" />
                <span>Reset View</span>
              </button>

              <button
                type="button"
                onClick={handleToggleFullscreen}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#d8deeb] bg-white hover:border-[#c49a52] text-xs font-semibold text-[#181a2f] transition-colors cursor-pointer"
              >
                {isFullscreen ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5 text-[#c49a52]" />
                    <span>Exit Fullscreen</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5 text-[#c49a52]" />
                    <span>Fullscreen View</span>
                  </>
                )}
              </button>

              <a
                href={PROJECT_INFO.media.streetViewTourUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#22233b] hover:bg-[#c49a52] text-white text-xs font-semibold transition-colors"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </ScrollScaleFrame>
      </div>
    </section>
  );
}
