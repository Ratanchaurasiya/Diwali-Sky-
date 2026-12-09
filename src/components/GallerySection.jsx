import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Expand, X, ChevronLeft, ChevronRight } from 'lucide-react';
import TypewriterTitle from './TypewriterTitle';
import { GALLERY_ITEMS } from '../data/diwaliSkyzData';

export default function GallerySection() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const categories = ['All', 'Architecture', 'Interiors', 'Lifestyle'];

  const filteredItems =
    activeCategory === 'All'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const showPrev = useCallback(() => {
    setLightboxIndex((prev) => (prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length));
  }, [filteredItems.length]);

  const showNext = useCallback(() => {
    setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % filteredItems.length));
  }, [filteredItems.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e) => {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showPrev();
      if (e.key === 'ArrowRight') showNext();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [lightboxIndex, closeLightbox, showPrev, showNext]);

  const activeItem = lightboxIndex !== null ? filteredItems[lightboxIndex] : null;

  return (
    <section id="gallery" className="py-24 relative bg-[#FAF9F6] border-t border-[#DEDAD2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        {/* Header & Category Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#DEDAD2] pb-8">
          <div className="space-y-3 max-w-2xl">
            <span className="text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#B69B65] block">
              PROJECT GALLERY
            </span>
            <TypewriterTitle
              as="h2"
              className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#171717] tracking-tight block"
            >
              Architecture, Interiors & <span className="text-[#B69B65]">Open Spaces</span>
            </TypewriterTitle>
            <p className="text-sm sm:text-base text-[#5C5852] font-light leading-relaxed">
              Verified architectural elevations, landscaped central courtyard, and 3 BHK interior visuals of DIWALI SKYZ.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setLightboxIndex(null);
                }}
                className={`px-4 py-2 text-xs font-sans font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer border ${
                  activeCategory === cat
                    ? 'bg-[#B69B65] text-white border-[#B69B65]'
                    : 'bg-white text-[#5C5852] hover:text-[#171717] border-[#DEDAD2]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Responsive Image Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group text-left bg-white border border-[#DEDAD2] hover:border-[#B69B65] overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col"
            >
              <div className="relative h-64 overflow-hidden bg-[#F5F1E8]">
                <img
                  src={item.src}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="absolute top-3 left-3 px-2.5 py-1 bg-white/95 border border-[#DEDAD2] text-[10px] font-sans font-bold uppercase tracking-wider text-[#B69B65]">
                  {item.category}
                </div>
                <div className="absolute bottom-3 right-3 w-9 h-9 bg-white/95 border border-[#DEDAD2] text-[#171717] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Expand className="w-4 h-4 text-[#B69B65]" />
                </div>
              </div>

              <div className="p-5 space-y-1.5 flex-1">
                <h3 className="text-base font-serif font-bold text-[#171717] group-hover:text-[#B69B65] transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-[#5C5852] font-light leading-relaxed">{item.caption}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Full-Screen Lightbox Modal */}
      {activeItem &&
        createPortal(
          <div
            className="modal-backdrop-overlay"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeLightbox();
            }}
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
          >
            <div
              className="relative w-full max-w-5xl bg-[#141414] border border-[#2E2E2E] shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Top Lightbox Bar */}
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#2E2E2E] text-white">
                <div>
                  <span className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-[#B69B65] block">
                    {activeItem.category} • {lightboxIndex + 1} / {filteredItems.length}
                  </span>
                  <h4 className="text-sm sm:text-base font-serif font-semibold">{activeItem.title}</h4>
                </div>
                <button
                  type="button"
                  onClick={closeLightbox}
                  className="p-2 bg-[#1F1F1F] border border-[#2E2E2E] text-[#E6D5B8] hover:text-white hover:border-[#B69B65] cursor-pointer"
                  aria-label="Close lightbox"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Image Stage */}
              <div className="relative bg-black flex items-center justify-center max-h-[72vh] min-h-[320px]">
                <img
                  src={activeItem.src}
                  alt={activeItem.title}
                  className="max-h-[72vh] w-auto max-w-full object-contain"
                />

                <button
                  type="button"
                  onClick={showPrev}
                  aria-label="Previous image"
                  className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/75 border border-[#B69B65]/50 text-white hover:bg-[#B69B65] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Next image"
                  className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/75 border border-[#B69B65]/50 text-white hover:bg-[#B69B65] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* Caption Bar */}
              <div className="px-5 py-3.5 bg-[#141414] border-t border-[#2E2E2E] text-xs text-[#A39F97]">
                {activeItem.caption}
              </div>
            </div>
          </div>,
          document.getElementById('modal-root') || document.body
        )}
    </section>
  );
}
