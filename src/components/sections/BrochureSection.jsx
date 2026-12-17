import React from 'react';
import { Download, Eye, CheckCircle2 } from 'lucide-react';
import TypewriterTitle from '../common/TypewriterTitle';
import { MotionCard, MotionItem } from '../common/MotionPrimitives';
import { PROJECT_INFO } from '../../data/diwaliSkyzData';
import { getResponsiveImageProps } from '../../utils/responsiveImage';

export default function BrochureSection({ onOpenBrochure }) {
  return (
    <section id="brochure" className="py-24 relative bg-[#22233b] text-[#f3f5fa] border-t border-[#323557]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Brochure Details & CTAs */}
          <MotionItem className="lg:col-span-6 space-y-6">
            <span className="text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#e3c383] block">
              OFFICIAL PROJECT BROCHURE
            </span>
            <TypewriterTitle
              as="h2"
              className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-white tracking-tight block"
            >
              View &amp; Download the{' '}
              <a
                href={PROJECT_INFO.media.googleMapsShortUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Open DIWALI SKYZ on Google Maps"
                className="text-[#e3c383] hover:text-white underline decoration-[#c49a52]/60 underline-offset-4 transition-colors"
              >
                DIWALI SKYZ
              </a>{' '}
              Brochure
            </TypewriterTitle>
            <p className="text-sm sm:text-base text-[#cdd3e4] font-light leading-relaxed">
              Situated along Ahmedabad&apos;s sought-after{' '}
              <strong className="text-[#e3c383] font-medium">Vaishnodevi Circle</strong>{' '}
              corridor — access the complete official{' '}
              <a
                href={PROJECT_INFO.media.googleMapsShortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#e3c383] hover:text-white underline decoration-[#c49a52]/60 underline-offset-4"
              >
                Diwali Skyz
              </a>{' '}
              brochure with exact 3 BHK dimensions, floor plans, specifications, and location map.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {[
                '3 BHK Unit & Floor Plans',
                'Construction Specifications',
                'Location & Landmarks Map',
                `RERA: ${PROJECT_INFO.reraNumber.slice(-15)}`,
              ].map((item) => (
                <div key={item} className="flex items-center gap-2.5 text-xs text-[#e3c383]">
                  <CheckCircle2 className="w-4 h-4 text-[#c49a52] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => onOpenBrochure && onOpenBrochure()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#c49a52] text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#9e7839] transition-colors shadow-md cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Brochure (PDF)</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenBrochure && onOpenBrochure()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full border border-[#c49a52]/65 text-[#f3f5fa] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#c49a52] hover:text-white transition-colors cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span>View Brochure Online</span>
              </button>
            </div>
          </MotionItem>

          {/* Right: Interactive Brochure Page Previews with Motion */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
            <MotionCard delay={0.06} hoverY={-6} className="flex">
              <button
                type="button"
                onClick={() => onOpenBrochure && onOpenBrochure()}
                className="group relative w-full rounded-2xl overflow-hidden border border-[#343759] bg-[#191b30] hover:border-[#c49a52] transition-all text-left cursor-pointer flex flex-col justify-between shadow-lg"
              >
                <img
                  src="/images/brochure-preview-p1.webp"
                  {...getResponsiveImageProps('/images/brochure-preview-p1.webp', '(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw')}
                  alt="DIWALI SKYZ Official Brochure Page 1 Preview — Specifications and Location Map at Vaishnodevi Circle"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-64 sm:h-72 object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="p-3.5 border-t border-[#343759] flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">Page 1 • Specs &amp; Location</span>
                  <Eye className="w-4 h-4 text-[#e3c383]" />
                </div>
              </button>
            </MotionCard>

            <MotionCard delay={0.14} hoverY={-6} className="flex">
              <button
                type="button"
                onClick={() => onOpenBrochure && onOpenBrochure()}
                className="group relative w-full rounded-2xl overflow-hidden border border-[#343759] bg-[#191b30] hover:border-[#c49a52] transition-all text-left cursor-pointer flex flex-col justify-between shadow-lg"
              >
                <img
                  src="/images/brochure-preview-p2.webp"
                  {...getResponsiveImageProps('/images/brochure-preview-p2.webp', '(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw')}
                  alt="DIWALI SKYZ Official Brochure Page 2 Preview — 3 BHK Unit and Floor Plans"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-64 sm:h-72 object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="p-3.5 border-t border-[#343759] flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">Page 2 • Floor &amp; Unit Plans</span>
                  <Eye className="w-4 h-4 text-[#e3c383]" />
                </div>
              </button>
            </MotionCard>
          </div>
        </div>
      </div>
    </section>
  );
}
