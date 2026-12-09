import React from 'react';
import { Download, Eye, ExternalLink, FileText, CheckCircle2 } from 'lucide-react';
import TypewriterTitle from './TypewriterTitle';
import { PROJECT_INFO } from '../data/diwaliSkyzData';

export default function BrochureSection({ onOpenBrochure }) {
  return (
    <section id="brochure" className="py-24 relative bg-[#171717] text-[#F5F1E8] border-t border-[#2E2E2E]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Brochure Details & CTAs */}
          <div className="lg:col-span-6 space-y-6">
            <span className="text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#B69B65] block">
              OFFICIAL PROJECT BROCHURE
            </span>
            <TypewriterTitle
              as="h2"
              className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-white tracking-tight block"
            >
              View & Download the <span className="text-[#B69B65]">DIWALI SKYZ Brochure</span>
            </TypewriterTitle>
            <p className="text-sm sm:text-base text-[#C9C4BA] font-light leading-relaxed">
              Access the complete official brochure containing exact 3 BHK unit dimensions, typical and ground floor plans, construction specifications, RERA registration details, and neighborhood location map.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {[
                '3 BHK Unit & Floor Plans',
                'Construction Specifications',
                'Location & Landmarks Map',
                `RERA: ${PROJECT_INFO.reraNumber.slice(-15)}`,
              ].map((item) => (
                <div key={item} className="flex items-center gap-2.5 text-xs text-[#E6D5B8]">
                  <CheckCircle2 className="w-4 h-4 text-[#B69B65] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <a
                href={PROJECT_INFO.media.brochureLocalPdf}
                download="DIWALI-SKYZ-Official-Brochure.pdf"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#B69B65] text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#A38854] transition-colors shadow-md"
              >
                <Download className="w-4 h-4" />
                <span>Download Brochure (PDF)</span>
              </a>

              <button
                type="button"
                onClick={() => onOpenBrochure && onOpenBrochure()}
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#B69B65]/60 text-[#F5F1E8] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#B69B65] hover:text-white transition-colors cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span>View Brochure Online</span>
              </button>

              <a
                href={PROJECT_INFO.media.brochureShortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-[#A39F97] hover:text-[#B69B65] transition-colors underline underline-offset-4"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Official Drive Folder</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Right: Interactive Brochure Page Previews */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => onOpenBrochure && onOpenBrochure()}
              className="group relative overflow-hidden border border-[#2E2E2E] bg-[#1F1F1F] hover:border-[#B69B65] transition-all text-left cursor-pointer"
            >
              <img
                src="/images/brochure-preview-p1.webp"
                alt="DIWALI SKYZ Official Brochure Page 1 Preview — Specifications and Location Map"
                loading="lazy"
                decoding="async"
                className="w-full h-56 object-cover object-top group-hover:scale-105 transition-transform duration-500"
              />
              <div className="p-3.5 border-t border-[#2E2E2E] flex items-center justify-between text-xs">
                <span className="font-semibold text-white">Page 1 • Specs & Location</span>
                <Eye className="w-4 h-4 text-[#B69B65]" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => onOpenBrochure && onOpenBrochure()}
              className="group relative overflow-hidden border border-[#2E2E2E] bg-[#1F1F1F] hover:border-[#B69B65] transition-all text-left cursor-pointer"
            >
              <img
                src="/images/brochure-preview-p2.webp"
                alt="DIWALI SKYZ Official Brochure Page 2 Preview — 3 BHK Unit and Floor Plans"
                loading="lazy"
                decoding="async"
                className="w-full h-56 object-cover object-top group-hover:scale-105 transition-transform duration-500"
              />
              <div className="p-3.5 border-t border-[#2E2E2E] flex items-center justify-between text-xs">
                <span className="font-semibold text-white">Page 2 • Floor & Unit Plans</span>
                <Eye className="w-4 h-4 text-[#B69B65]" />
              </div>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
