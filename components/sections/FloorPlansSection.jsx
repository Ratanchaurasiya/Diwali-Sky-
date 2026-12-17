'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  X,
  ArrowUpRight,
  FileText,
  Loader2,
  ImageOff,
} from 'lucide-react';
import { MotionCard, ScrollScaleFrame } from '@/components/common/MotionPrimitives';
import { FLOOR_PLANS } from '@/lib/diwaliSkyzData';
import { useLayoutActions } from '@/hooks/useLayoutActions';
import { getImageDimensions } from '@/utils/responsiveImage';

export default function FloorPlansSection({ onOpenBrochure, headingAs = 'h2' }) {
  const layoutActions = useLayoutActions();
  const handleOpenBrochure = onOpenBrochure || layoutActions.onOpenBrochure;

  const HeadingTag = headingAs === 'h1' ? 'h1' : 'h2';
  const [activePlanId, setActivePlanId] = useState(FLOOR_PLANS[0].id);
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [planStatus, setPlanStatus] = useState('loading');
  const [retryCount, setRetryCount] = useState(0);

  const activePlan = FLOOR_PLANS.find((p) => p.id === activePlanId) || FLOOR_PLANS[0];
  const imgSrc = retryCount > 0 ? `${activePlan.image}?retry=${retryCount}` : activePlan.image;
  const imgDim = getImageDimensions(activePlan.image);

  const handlePlanChange = (id) => {
    if (id === activePlanId) return;
    setActivePlanId(id);
    setZoom(1);
    setPlanStatus('loading');
  };

  useEffect(() => {
    if (!isFullscreen) return undefined;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isFullscreen]);

  return (
    <section id="floor-plans" className="py-20 sm:py-28 relative bg-[#f3f5fa] border-t border-[#d8deeb]">
      <div className="w-[min(1200px,calc(100%-32px))] sm:w-[min(1200px,calc(100%-48px))] mx-auto space-y-12">
        {/* Reference Section Head */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="editorial-eyebrow text-[12px] font-sans font-bold uppercase tracking-[0.24em] text-[#c49a52]">
              Thoughtful Planning
            </span>
            <HeadingTag className="font-serif font-semibold text-[clamp(36px,4.6vw,58px)] leading-[1.05] text-[#181a2f] mt-3.5 mb-0">
              Floor plans &amp; <em className="italic text-[#c49a52] font-medium">apartment details</em>
            </HeadingTag>
          </div>
          <p className="max-w-[440px] text-[#4b516b] text-sm sm:text-base m-0 leading-relaxed">
            Explore the brochure-verified 3 BHK layout, room planning, and two-tower dimensions of your future home.
          </p>
        </div>

        {/* Exact Reference 2-Col Floor Grid with Scroll Scale */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 lg:gap-[70px] items-center">
          {/* Left Plan Card */}
          <ScrollScaleFrame className="bg-white border border-[#d8deeb] rounded-[18px] p-4 sm:p-[18px] shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="inline-flex flex-wrap gap-1 bg-[#f3f5fa] border border-[#d8deeb] rounded-full p-1" role="tablist" aria-label="Apartment plan selector">
                {FLOOR_PLANS.map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    role="tab"
                    aria-selected={activePlanId === plan.id}
                    onClick={() => handlePlanChange(plan.id)}
                    className={`px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer ${
                      activePlanId === plan.id
                        ? 'bg-[#22233b] text-white'
                        : 'text-[#646b86] hover:text-[#181a2f]'
                    }`}
                  >
                    {plan.tabLabel}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#d8deeb] bg-[#f3f5fa] hover:border-[#c49a52] text-xs font-semibold text-[#181a2f] transition-colors cursor-pointer"
                aria-label="Zoom fullscreen floor plan"
              >
                <Maximize2 className="w-3.5 h-3.5 text-[#c49a52]" />
                <span>Zoom</span>
              </button>
            </div>

            <div
              role="button"
              tabIndex={0}
              onClick={() => setIsFullscreen(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setIsFullscreen(true);
                }
              }}
              aria-label={`Open ${activePlan.title} fullscreen zoom view`}
              className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#f8faff] block cursor-zoom-in focus:outline-none"
            >
              {planStatus === 'loading' && (
                <div className="absolute inset-0 bg-[#f8faff] flex items-center justify-center z-10">
                  <Loader2 className="w-6 h-6 text-[#c49a52] animate-spin" />
                </div>
              )}

              {planStatus === 'error' ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-2.5">
                  <ImageOff className="w-7 h-7 text-[#646b86]" />
                  <span className="text-xs text-[#646b86]">Could not load blueprint.</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPlanStatus('loading');
                      setRetryCount((c) => c + 1);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#22233b] text-white text-xs font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Retry</span>
                  </button>
                </div>
              ) : (
                <Image
                  key={imgSrc}
                  src={imgSrc}
                  alt={activePlan.title}
                  fill
                  priority
                  unoptimized={retryCount > 0}
                  sizes="(max-width: 1023px) 100vw, 55vw"
                  onLoad={() => setPlanStatus('loaded')}
                  onError={() => setPlanStatus('error')}
                  className={`object-contain transition-opacity duration-300 ${
                    planStatus === 'loaded' ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              )}
            </div>

            <small className="block text-center text-[#646b86] text-xs mt-3">
              {activePlan.subtitle} — click drawing for interactive zoom
            </small>
          </ScrollScaleFrame>

          {/* Right Room Details Panel */}
          <div>
            <span className="editorial-eyebrow text-[12px] font-sans font-bold uppercase tracking-[0.24em] text-[#c49a52]">
              Verified Brochure Dimensions
            </span>
            <h3 className="font-serif font-semibold text-[clamp(32px,3.4vw,44px)] leading-[1.08] text-[#181a2f] mt-3.5 mb-2.5">
              {activePlan.title}
            </h3>
            <p className="text-sm sm:text-base text-[#4b516b] leading-relaxed m-0">
              A spacious and functional 260 Sq. Yd. corner-flat layout designed to bring privacy and comfort to every family member.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-7">
              {activePlan.roomDimensions.slice(0, 6).map((dim, idx) => (
                <MotionCard
                  key={dim.label}
                  delay={idx * 0.04}
                  hoverY={-3}
                  className="bg-white border border-[#d8deeb] hover:border-[#c49a52] rounded-xl px-[18px] py-4 transition-colors"
                >
                  <span className="block text-[11px] uppercase tracking-[0.14em] text-[#646b86] mb-0.5">
                    {dim.label}
                  </span>
                  <strong className="text-base font-semibold text-[#181a2f]">{dim.size}</strong>
                </MotionCard>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2.5 px-[26px] py-[15px] rounded-full border border-[#22233b] bg-[#22233b] hover:bg-[#c49a52] hover:border-[#c49a52] text-white text-[13px] font-semibold tracking-[0.06em] transition-all hover:-translate-y-0.5 group"
              >
                <span>Request Floor Plan</span>
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>

              <button
                type="button"
                onClick={() => handleOpenBrochure?.()}
                className="inline-flex items-center justify-center gap-2.5 px-[26px] py-[15px] rounded-full border border-[#d8deeb] bg-white hover:border-[#22233b] text-[#181a2f] text-[13px] font-semibold tracking-[0.06em] transition-colors cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>Get Brochure</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Plan Preview Modal */}
      {isFullscreen &&
        createPortal(
          <div
            className="modal-backdrop-overlay"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsFullscreen(false);
            }}
            role="dialog"
            aria-modal="true"
            aria-label={`${activePlan.title} Fullscreen Preview`}
          >
            <div
              className="relative w-full max-w-6xl rounded-2xl bg-white border border-[#d8deeb] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-3.5 bg-[#f3f5fa] border-b border-[#d8deeb]">
                <div>
                  <span className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-[#c49a52] block">
                    DIWALI SKYZ • BROCHURE LAYOUT
                  </span>
                  <h4 className="text-base font-serif font-bold text-[#181a2f]">{activePlan.title}</h4>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                    className="p-2 bg-white border border-[#d8deeb] text-[#181a2f] hover:border-[#c49a52] cursor-pointer"
                    aria-label="Zoom out"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-semibold px-2">{Math.round(zoom * 100)}%</span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
                    className="p-2 bg-white border border-[#d8deeb] text-[#181a2f] hover:border-[#c49a52] cursor-pointer"
                    aria-label="Zoom in"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsFullscreen(false)}
                    className="p-2 bg-[#22233b] text-white hover:bg-[#c49a52] cursor-pointer ml-2"
                    aria-label="Close fullscreen preview"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-auto p-6 bg-[#f3f5fa] flex items-center justify-center">
                <Image
                  src={imgSrc}
                  alt={activePlan.title}
                  width={imgDim.width}
                  height={imgDim.height}
                  unoptimized={retryCount > 0}
                  sizes="100vw"
                  style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
                  className="max-w-full max-h-[75vh] w-auto h-auto object-contain transition-transform duration-200 bg-white"
                />
              </div>
            </div>
          </div>,
          document.getElementById('modal-root') || document.body
        )}
    </section>
  );
}
