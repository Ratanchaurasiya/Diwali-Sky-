import React from 'react';
import { CheckCircle2, ShieldCheck, MapPin, Building2 } from 'lucide-react';
import TypewriterTitle from './TypewriterTitle';
import { BROCHURE_SPECIFICATIONS, PROJECT_INFO } from '../data/diwaliSkyzData';

const AboutSection = () => {
  return (
    <section id="about" className="py-24 relative bg-white border-t border-[#DEDAD2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#B69B65] block">
            THE RESIDENCE
          </span>
          <TypewriterTitle
            as="h2"
            className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#171717] tracking-tight block"
          >
            About <span className="text-[#B69B65]">DIWALI SKYZ</span>
          </TypewriterTitle>
          <div className="w-12 h-px bg-[#B69B65] mx-auto" />
          <p className="text-[#5C5852] text-sm sm:text-base font-light leading-relaxed">
            A ready-to-move, pure residential sanctuary of just 108 King Size 3 BHK homes across two towers, positioned right off 200 Ft. S.P. Ring Road at Vaishnodevi Circle, Ahmedabad.
          </p>
        </div>

        {/* Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Front Facade Elevation */}
          <div className="lg:col-span-5 relative">
            <div className="relative overflow-hidden border border-[#DEDAD2] bg-[#FAF9F6] group">
              <img
                src="/images/exterior-evening-elevation.webp"
                alt="DIWALI SKYZ Twin Towers Evening Architectural Elevation at Vaishnodevi Circle"
                loading="lazy"
                decoding="async"
                className="w-full h-[420px] lg:h-[480px] object-cover object-center group-hover:scale-105 transition-transform duration-700"
              />

              <div className="absolute bottom-5 left-5 right-5 p-4 bg-white/95 border border-[#DEDAD2] backdrop-blur-md shadow-sm">
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 bg-[#FAF9F6] border border-[#B69B65]/40 text-[#B69B65] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#171717] font-serif">
                      Registered & Ready for Possession
                    </h3>
                    <p className="text-[11px] text-[#5C5852] mt-0.5">
                      RERA Reg: {PROJECT_INFO.reraNumber}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Positioning Pillars */}
          <div className="lg:col-span-7 space-y-4">
            <div className="p-6 bg-[#FAF9F6] border border-[#DEDAD2] hover:border-[#B69B65] transition-colors">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-white border border-[#DEDAD2] flex items-center justify-center shrink-0 mt-0.5">
                  <Building2 className="w-4 h-4 text-[#B69B65]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#171717] font-serif">
                    Pure Residential Community — Zero Commercial Spaces
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5C5852] mt-1.5 leading-relaxed font-light">
                    Designed exclusively for families, DIWALI SKYZ houses only residential apartments with no ground-floor commercial shops—preserving quietude, security, and neighborly privacy.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 bg-[#FAF9F6] border border-[#DEDAD2] hover:border-[#B69B65] transition-colors">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-white border border-[#DEDAD2] flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4 text-[#B69B65]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#171717] font-serif">
                    King Size 260 Sq. Yd. Layouts with Three Master Bedrooms
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5C5852] mt-1.5 leading-relaxed font-light">
                    Every single flat is a corner flat featuring three spacious master bedrooms, an expansive living-dining area, an extra-large balcony, dedicated kitchen with store and wash yard, and private vestibule entry.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 bg-[#FAF9F6] border border-[#DEDAD2] hover:border-[#B69B65] transition-colors">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-white border border-[#DEDAD2] flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4 text-[#B69B65]" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#171717] font-serif">
                    Right on 200 Ft. S.P. Ring Road at Vaishnodevi Junction
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5C5852] mt-1.5 leading-relaxed font-light">
                    Located beside Tragad Underpass near Ratna Paradise and Vaishnodevi Circle, offering effortless connectivity across SG Highway, Gandhinagar, Science City, and Ahmedabad Airport.
                  </p>
                </div>
              </div>
            </div>

            {/* Site Address Bar */}
            <div className="p-4 bg-[#171717] text-[#F5F1E8] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-start sm:items-center gap-2.5">
                <MapPin className="w-4 h-4 text-[#B69B65] shrink-0 mt-0.5 sm:mt-0" />
                <span>{PROJECT_INFO.address}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Brochure Specifications Grid */}
        <div className="pt-8 border-t border-[#DEDAD2] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-[10px] font-sans font-bold uppercase tracking-[0.24em] text-[#B69B65]">
                BROCHURE SPECIFICATIONS
              </span>
              <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#171717] mt-1">
                Construction & Material Standards
              </h3>
            </div>
            <span className="text-xs text-[#77736C]">
              Verified directly from the official DIWALI SKYZ brochure
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {BROCHURE_SPECIFICATIONS.map((spec) => (
              <div
                key={spec.category}
                className="p-5 bg-[#FAF9F6] border border-[#DEDAD2] hover:border-[#B69B65] transition-colors space-y-1.5"
              >
                <span className="text-[11px] font-sans font-bold uppercase tracking-[0.18em] text-[#B69B65] block">
                  {spec.category}
                </span>
                <p className="text-xs sm:text-sm text-[#3D3A35] font-light leading-relaxed">
                  {spec.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
