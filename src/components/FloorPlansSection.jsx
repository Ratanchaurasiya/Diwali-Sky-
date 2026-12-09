import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ZoomIn, ZoomOut, RotateCcw, Maximize2, X, Check, Compass, Download } from 'lucide-react';
import TypewriterTitle from './TypewriterTitle';
import { FLOOR_PLANS, PROJECT_INFO } from '../data/diwaliSkyzData';

export default function FloorPlansSection() {
  const [activePlanId, setActivePlanId] = useState(FLOOR_PLANS[0].id);
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const activePlan = FLOOR_PLANS.find((p) => p.id === activePlanId) || FLOOR_PLANS[0];

  const handlePlanChange = (id) => {
    setActivePlanId(id);
    setZoom(1);
  };

  useEffect(() => {
    if (!isFullscreen) return;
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
    <section id="floor-plans" className="py-24 relative bg-white border-t border-[#DEDAD2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#B69B65] block">
            OFFICIAL BROCHURE FLOOR PLANS
          </span>
          <TypewriterTitle
            as="h2"
            className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#171717] tracking-tight block"
          >
            Floor Plans & <span className="text-[#B69B65]">Apartment Details</span>
          </TypewriterTitle>
          <div className="w-12 h-px bg-[#B69B65] mx-auto" />
          <p className="text-sm sm:text-base text-[#5C5852] font-light leading-relaxed">
            Inspect the actual brochure-verified 3 BHK Unit Plan, Typical Two-Tower Layout, and Ground Floor Site Plan with interactive zoom and preview.
          </p>
        </div>

        {/* Plan Selector Tabs */}
        <div className="flex flex-wrap justify-center gap-2.5">
          {FLOOR_PLANS.map((plan) => (
            <button
              key={plan.id}
              type="button"
              onClick={() => handlePlanChange(plan.id)}
              className={`px-5 py-2.5 text-xs font-sans font-semibold uppercase tracking-[0.18em] transition-all cursor-pointer border ${
                activePlanId === plan.id
                  ? 'bg-[#B69B65] text-white border-[#B69B65]'
                  : 'bg-[#FAF9F6] text-[#5C5852] border-[#DEDAD2] hover:text-[#171717]'
              }`}
            >
              {plan.tabLabel}
            </button>
          ))}
        </div>

        {/* Main Viewer Card */}
        <div className="border border-[#DEDAD2] bg-white shadow-sm overflow-hidden">
          {/* Toolbar */}
          <div className="p-4 sm:p-5 bg-[#FAF9F6] border-b border-[#DEDAD2] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-white border border-[#DEDAD2] flex items-center justify-center text-[#B69B65] shrink-0">
                <Compass className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-serif font-bold text-[#171717]">
                  {activePlan.title}
                </h3>
                <p className="text-xs text-[#77736C]">{activePlan.subtitle}</p>
              </div>
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                disabled={zoom <= 1}
                className="p-2 bg-white border border-[#DEDAD2] text-[#171717] hover:border-[#B69B65] disabled:opacity-40 cursor-pointer"
                aria-label="Zoom out floor plan"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="px-2.5 py-1 bg-white border border-[#DEDAD2] text-xs font-semibold text-[#171717] min-w-[56px] text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
                disabled={zoom >= 2.5}
                className="p-2 bg-white border border-[#DEDAD2] text-[#171717] hover:border-[#B69B65] disabled:opacity-40 cursor-pointer"
                aria-label="Zoom in floor plan"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                className="p-2 bg-white border border-[#DEDAD2] text-[#171717] hover:border-[#B69B65] cursor-pointer"
                aria-label="Reset zoom"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#B69B65] transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Preview Fullscreen</span>
              </button>
            </div>
          </div>

          {/* Plan Canvas + Details */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
            {/* Left: Official Brochure Plan Image with Zoom & Scroll */}
            <div className="lg:col-span-8 bg-[#FAF9F6] border-b lg:border-b-0 lg:border-r border-[#DEDAD2] p-4 sm:p-6 overflow-auto max-h-[540px] flex items-center justify-center">
              <img
                src={activePlan.image}
                alt={activePlan.title}
                loading="lazy"
                decoding="async"
                style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
                className="max-w-full max-h-[480px] object-contain transition-transform duration-200 bg-white border border-[#DEDAD2] shadow-sm"
              />
            </div>

            {/* Right: Exact Brochure Dimensions & Highlights */}
            <div className="lg:col-span-4 p-6 sm:p-8 bg-white flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <div className="border-b border-[#DEDAD2] pb-3">
                  <span className="text-[10px] font-sans font-bold uppercase tracking-[0.22em] text-[#B69B65] block">
                    VERIFIED BROCHURE DIMENSIONS
                  </span>
                  <h4 className="text-lg font-serif font-bold text-[#171717] mt-1">
                    Room & Layout Schedule
                  </h4>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {activePlan.roomDimensions.map((dim) => (
                    <div key={dim.label} className="p-3 bg-[#FAF9F6] border border-[#DEDAD2]">
                      <span className="text-[10px] font-sans font-semibold uppercase text-[#77736C] block">
                        {dim.label}
                      </span>
                      <span className="text-xs sm:text-sm font-serif font-bold text-[#171717] mt-0.5 block">
                        {dim.size}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 pt-1">
                  <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#77736C] block">
                    Key Architectural Highlights
                  </span>
                  <div className="space-y-2">
                    {activePlan.highlights.map((h, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-[#3D3A35]">
                        <Check className="w-3.5 h-3.5 text-[#B69B65] shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#DEDAD2] space-y-2.5">
                <a
                  href={PROJECT_INFO.media.brochureLocalPdf}
                  download="DIWALI-SKYZ-Official-Brochure.pdf"
                  className="w-full py-3 bg-[#B69B65] text-white text-xs font-semibold uppercase tracking-[0.18em] flex items-center justify-center gap-2 hover:bg-[#A38854] transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Brochure (PDF)</span>
                </a>
                <p className="text-[10px] text-[#77736C] text-center">
                  Dimensions shown directly from the official DIWALI SKYZ brochure.
                </p>
              </div>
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
              className="relative w-full max-w-6xl bg-white border border-[#DEDAD2] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-5 py-3.5 bg-[#FAF9F6] border-b border-[#DEDAD2]">
                <div>
                  <span className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-[#B69B65] block">
                    DIWALI SKYZ • BROCHURE LAYOUT
                  </span>
                  <h4 className="text-base font-serif font-bold text-[#171717]">{activePlan.title}</h4>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                    className="p-2 bg-white border border-[#DEDAD2] text-[#171717] hover:border-[#B69B65] cursor-pointer"
                    aria-label="Zoom out"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-semibold px-2">{Math.round(zoom * 100)}%</span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
                    className="p-2 bg-white border border-[#DEDAD2] text-[#171717] hover:border-[#B69B65] cursor-pointer"
                    aria-label="Zoom in"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsFullscreen(false)}
                    className="p-2 bg-[#171717] text-white hover:bg-[#B69B65] cursor-pointer ml-2"
                    aria-label="Close fullscreen preview"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-auto p-6 bg-[#FAF9F6] flex items-center justify-center">
                <img
                  src={activePlan.image}
                  alt={activePlan.title}
                  style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
                  className="max-w-full max-h-[75vh] object-contain transition-transform duration-200 bg-white"
                />
              </div>
            </div>
          </div>,
          document.getElementById('modal-root') || document.body
        )}
    </section>
  );
}
