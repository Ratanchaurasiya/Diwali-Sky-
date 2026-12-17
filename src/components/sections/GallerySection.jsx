import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, RotateCcw, ImageOff, Plus } from 'lucide-react';
import { GALLERY_ITEMS } from '../../data/diwaliSkyzData';
import { isTouchViewport } from '../../utils/deviceCapabilities';
import { getResponsiveImageProps } from '../../utils/responsiveImage';

const DESKTOP_MEDIA_QUERY = '(min-width: 1024px)';

function getResponsivePageSize() {
  if (typeof window === 'undefined') return 9;
  return window.matchMedia(DESKTOP_MEDIA_QUERY).matches ? 9 : 6;
}

export default function GallerySection({ headingAs = 'h2' }) {
  const HeadingTag = headingAs === 'h1' ? 'h1' : 'h2';
  const isTouch = isTouchViewport();
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [pageSize, setPageSize] = useState(getResponsivePageSize);
  const [visibleCount, setVisibleCount] = useState(getResponsivePageSize);
  const [hasExpanded, setHasExpanded] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const categories = ['All', 'Architecture', 'Interiors', 'Lifestyle'];

  // Sync batch size (9 on desktop >=1024px, 6 on mobile & tablet <1024px)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mq = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const handleResize = () => {
      const nextSize = mq.matches ? 9 : 6;
      setPageSize(nextSize);
      if (!hasExpanded) {
        setVisibleCount(nextSize);
      } else {
        setVisibleCount((prev) => (prev < nextSize ? nextSize : prev));
      }
    };
    handleResize();
    mq.addEventListener('change', handleResize);
    return () => mq.removeEventListener('change', handleResize);
  }, [hasExpanded]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GALLERY_ITEMS.filter((item) => {
      const catMatch = activeCategory === 'All' || item.category === activeCategory;
      const textMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.caption.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [activeCategory, searchQuery]);

  const visibleItems = filteredItems.slice(0, visibleCount);
  const remainingCount = Math.max(0, filteredItems.length - visibleItems.length);
  const nextBatchCount = Math.min(pageSize, remainingCount);

  const handleLoadMore = () => {
    setHasExpanded(true);
    setVisibleCount((prev) => Math.min(filteredItems.length, prev + pageSize));
  };

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const showPrev = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
    );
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

  const resetFilters = () => {
    setActiveCategory('All');
    setSearchQuery('');
    setHasExpanded(false);
    setVisibleCount(pageSize);
    setLightboxIndex(null);
  };

  return (
    <section id="gallery" className="py-20 sm:py-28 relative bg-white border-t border-[#d8deeb]">
      <div className="w-[min(1200px,calc(100%-32px))] sm:w-[min(1200px,calc(100%-48px))] mx-auto relative z-10">
        {/* Reference Gallery Head + Pill Filters */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-14">
          <div className="min-w-0">
            <span className="editorial-eyebrow text-[12px] font-sans font-bold uppercase tracking-[0.24em] text-[#c49a52]">
              Project Gallery
            </span>
            <HeadingTag className="font-serif font-semibold text-[clamp(36px,4.6vw,58px)] leading-[1.05] text-[#181a2f] mt-3.5 mb-0">
              Architecture, interiors &amp; <em className="italic text-[#c49a52] font-medium">open spaces</em>
            </HeadingTag>
          </div>

          <div
            role="tablist"
            aria-label="Gallery category filters"
            className="inline-flex flex-nowrap items-center gap-1 bg-[#f3f5fa] border border-[#d8deeb] rounded-full p-[5px] max-w-full overflow-x-auto shrink-0 self-start lg:self-auto"
          >
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                onClick={() => {
                  setActiveCategory(cat);
                  setHasExpanded(false);
                  setVisibleCount(pageSize);
                  setLightboxIndex(null);
                }}
                className={`px-3.5 sm:px-5 py-2 rounded-full text-xs sm:text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  activeCategory === cat
                    ? 'bg-[#22233b] text-white shadow-sm'
                    : 'text-[#646b86] hover:text-[#181a2f]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Empty State or Asymmetric 4-Col Reference Gallery Grid */}
        {filteredItems.length === 0 ? (
          <div className="bg-[#f3f5fa] border border-[#d8deeb] rounded-2xl p-12 text-center space-y-4">
            <ImageOff className="w-8 h-8 text-[#c49a52] mx-auto" />
            <div className="space-y-1">
              <h3 className="text-lg font-serif font-bold text-[#181a2f]">No Matching Visuals Found</h3>
              <p className="text-xs text-[#646b86]">
                No architectural or interior visuals matched &ldquo;{searchQuery}&rdquo;.
              </p>
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#22233b] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#c49a52] cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 auto-rows-[170px] sm:auto-rows-[220px] lg:auto-rows-[240px] gap-2.5 sm:gap-3.5">
              {visibleItems.map((item, idx) => (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  initial={{ opacity: 0, y: 22, scale: 0.97 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.08 }}
                  whileHover={isTouch ? undefined : { y: -4 }}
                  transition={{
                    duration: isTouch ? 0.35 : 0.5,
                    delay: isTouch ? Math.min((idx % 4) * 0.03, 0.09) : (idx % 4) * 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`group relative overflow-hidden rounded-[14px] cursor-zoom-in bg-[#e5eaf5] border border-[#d8deeb] p-0 text-left ${
                    idx === 0 ? 'col-span-2 lg:row-span-2' : idx === 3 ? 'lg:row-span-2' : ''
                  }`}
                >
                  <img
                    src={item.src}
                    {...getResponsiveImageProps(
                      item.src,
                      idx === 0
                        ? '(max-width: 767px) 100vw, 50vw'
                        : '(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw'
                    )}
                    alt={item.title}
                    loading={idx < 2 ? 'eager' : 'lazy'}
                    decoding="async"
                    className="w-full h-full object-cover object-center group-hover:scale-[1.07] transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#16182c]/75 via-transparent to-transparent sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                  <span className="absolute left-3.5 bottom-3.5 z-10 text-white text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] sm:translate-y-2 sm:opacity-0 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-300">
                    {item.category}
                  </span>
                </motion.button>
              ))}
            </div>

            {/* Footer & Load More */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-5 text-[13px] text-[#646b86]">
              <span>{String(visibleItems.length).padStart(2, '0')} visuals</span>
              {remainingCount > 0 ? (
                <button
                  type="button"
                  onClick={handleLoadMore}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#22233b] hover:bg-[#c49a52] text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Load More ({nextBatchCount})</span>
                </button>
              ) : (
                <span>Tap any image to view full screen</span>
              )}
            </div>
          </>
        )}
      </div>

      {/* Reference Fullscreen Dark Overlay Lightbox */}
      {activeItem &&
        createPortal(
          <div
            className="fixed inset-0 bg-[#121426]/95 z-[300] flex items-center justify-center p-6 sm:p-[60px_6vw]"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeLightbox();
            }}
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
          >
            <button
              type="button"
              onClick={closeLightbox}
              className="absolute right-6 top-5 w-[50px] h-[50px] rounded-full border border-white/35 bg-transparent hover:bg-white/10 text-white grid place-items-center cursor-pointer"
              aria-label="Close image"
            >
              <X className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showPrev();
              }}
              aria-label="Previous image"
              className="absolute left-2 sm:left-[22px] top-1/2 -translate-y-1/2 w-[42px] h-[42px] sm:w-[54px] sm:h-[54px] rounded-full border border-white/35 bg-white/[0.06] hover:bg-[#c49a52] hover:border-[#c49a52] text-white grid place-items-center transition-colors cursor-pointer z-20"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="max-w-full max-h-[82vh] flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
              <img
                src={activeItem.src}
                alt={activeItem.title}
                decoding="async"
                className="max-w-[min(100%,1200px)] max-h-[78vh] object-contain rounded-[10px]"
              />
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showNext();
              }}
              aria-label="Next image"
              className="absolute right-2 sm:right-[22px] top-1/2 -translate-y-1/2 w-[42px] h-[42px] sm:w-[54px] sm:h-[54px] rounded-full border border-white/35 bg-white/[0.06] hover:bg-[#c49a52] hover:border-[#c49a52] text-white grid place-items-center transition-colors cursor-pointer z-20"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="absolute bottom-6 left-4 right-4 text-center text-white text-xs tracking-[0.18em] uppercase pointer-events-none">
              {activeItem.title} · {lightboxIndex + 1} / {filteredItems.length}
            </div>
          </div>,
          document.getElementById('modal-root') || document.body
        )}
    </section>
  );
}
