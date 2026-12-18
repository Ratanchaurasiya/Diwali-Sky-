'use client';

import Image from 'next/image';
import Link from 'next/link';
import { CheckCircle2, ShieldCheck, MapPin, Building2, ArrowRight, Sun } from 'lucide-react';
import TypewriterTitle from '@/components/common/TypewriterTitle';
import { MotionCard, MotionItem, ParallaxFrame } from '@/components/common/MotionPrimitives';
import { BROCHURE_SPECIFICATIONS, PROJECT_INFO } from '@/lib/diwaliSkyzData';

const AboutSection = () => {
  return (
    <section id="about" className="relative bg-white border-t border-[#d8deeb]">
      {/* About DIWALI SKYZ Architectural Intro */}
      <div className="py-20 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-14">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="editorial-eyebrow text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#c49a52] justify-center">
            THE RESIDENCE
          </span>
          <TypewriterTitle
            as="h2"
            className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#181a2f] tracking-tight block"
          >
            About <span className="italic text-[#c49a52]">DIWALI SKYZ</span>
          </TypewriterTitle>
          <p className="text-[#4b516b] text-sm sm:text-base font-light leading-relaxed">
            A ready-to-move, pure residential sanctuary of just 108 King Size 3 BHK homes across two towers, positioned at Vaishnodevi Circle, Ahmedabad.
          </p>
        </div>

        {/* Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Front Facade Elevation with Parallax */}
          <div className="lg:col-span-5 relative">
            <MotionCard
              delay={0.05}
              hoverY={-4}
              className="relative rounded-2xl overflow-hidden border border-[#d8deeb] bg-[#f3f5fa] group shadow-sm"
            >
              <ParallaxFrame offset={26} className="h-[380px] sm:h-[440px] lg:h-[490px] w-full">
                <Image
                  src="/images/exterior-evening-elevation.webp"
                  alt="DIWALI SKYZ Twin Towers evening architectural elevation at Vaishnodevi Circle, Ahmedabad"
                  width={1152}
                  height={864}
                  sizes="(max-width: 1023px) 100vw, 42vw"
                  className="w-full h-[116%] -mt-[8%] object-cover object-center group-hover:scale-105 transition-transform duration-700"
                />
              </ParallaxFrame>

              <div className="absolute bottom-4 left-4 right-4 p-4 rounded-xl bg-white/95 border border-[#d8deeb] backdrop-blur-md shadow-sm">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-[#eef2f9] text-[#22233b] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5 text-[#c49a52]" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#181a2f] font-serif">
                      Ready for Possession
                    </h3>
                    <p className="text-[11px] text-[#4b516b] mt-0.5">
                      Only 2 Towers · 108 Pure Residential 3 BHK Homes
                    </p>
                  </div>
                </div>
              </div>
            </MotionCard>
          </div>

          {/* Right Column: Positioning Pillars */}
          <div className="lg:col-span-7 space-y-4">
            <MotionCard
              delay={0.08}
              className="p-6 rounded-2xl bg-[#f3f5fa] border border-[#d8deeb] hover:border-[#c49a52] transition-colors"
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-white border border-[#d8deeb] flex items-center justify-center shrink-0 mt-0.5">
                  <Building2 className="w-4 h-4 text-[#c49a52]" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#181a2f] font-serif">
                    Pure Residential Community — Zero Commercial Spaces
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4b516b] mt-1.5 leading-relaxed font-light">
                    Designed exclusively for families, DIWALI SKYZ houses only residential apartments with no ground-floor commercial shops—preserving quietude, security, and neighborly privacy.
                  </p>
                </div>
              </div>
            </MotionCard>

            <MotionCard
              delay={0.14}
              className="p-6 rounded-2xl bg-[#f3f5fa] border border-[#d8deeb] hover:border-[#c49a52] transition-colors"
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-white border border-[#d8deeb] flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4 text-[#c49a52]" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#181a2f] font-serif">
                    King Size 260 Sq. Yd. Layouts with Three Master Bedrooms
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4b516b] mt-1.5 leading-relaxed font-light">
                    Every single flat is a corner flat featuring three spacious master bedrooms, an expansive living-dining area, an extra-large balcony, dedicated kitchen with store and wash yard, and private vestibule entry.
                  </p>
                </div>
              </div>
            </MotionCard>

            <MotionCard
              delay={0.2}
              className="p-6 rounded-2xl bg-[#f3f5fa] border border-[#d8deeb] hover:border-[#c49a52] transition-colors"
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-white border border-[#d8deeb] flex items-center justify-center shrink-0 mt-0.5">
                  <Sun className="w-4 h-4 text-[#c49a52]" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#181a2f] font-serif">
                    Spacious Balcony
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4b516b] mt-1.5 leading-relaxed font-light">
                    Every 3 BHK residence opens onto an extra-large 11&apos;-0&quot; × 5&apos;-6&quot; private balcony overlooking the landscaped central courtyard, filling your home with fresh airflow and natural daylight.
                  </p>
                </div>
              </div>
            </MotionCard>

            <MotionCard
              delay={0.24}
              className="p-6 rounded-2xl bg-[#f3f5fa] border border-[#d8deeb] hover:border-[#c49a52] transition-colors"
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-white border border-[#d8deeb] flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4 text-[#c49a52]" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#181a2f] font-serif">
                    Prime Location at Vaishnodevi Circle &amp; Vaishnodevi Junction
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4b516b] mt-1.5 leading-relaxed font-light">
                    Located beside Tragad Underpass near Ratna Paradise at Vaishnodevi Circle, offering effortless connectivity across SG Highway, Gandhinagar, Science City, and Ahmedabad Airport.
                  </p>
                </div>
              </div>
            </MotionCard>

            {/* Site Address Bar */}
            <MotionItem delay={0.25}>
              <div className="p-4 rounded-xl bg-[#22233b] text-[#f3f5fa] border border-[#323557] flex items-start sm:items-center gap-3 text-xs">
                <MapPin className="w-4 h-4 text-[#e3c383] shrink-0 mt-0.5 sm:mt-0" />
                <span className="leading-relaxed">{PROJECT_INFO.address}</span>
              </div>
            </MotionItem>
          </div>
        </div>
      </div>

      {/* Brochure Midnight Navy Construction & Material Specifications Section */}
      <div className="bg-[#22233b] text-[#f3f5fa] py-20 sm:py-24 border-t border-[#323557]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Sticky Left Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-4">
            <span className="editorial-eyebrow text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#e3c383]">
              VERIFIED SPECIFICATIONS
            </span>
            <h3 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-white leading-[1.08]">
              Construction &amp; <span className="italic text-[#e3c383] font-medium">Material Standards</span>
            </h3>
            <p className="text-sm sm:text-base text-[#c8cee0] font-light leading-relaxed max-w-md">
              Verified construction specifications directly from the official DIWALI SKYZ brochure for lasting comfort and dependability.
            </p>
            <div className="pt-2">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#c49a52] hover:bg-[#9e7839] text-white text-xs font-semibold uppercase tracking-[0.18em] transition-all hover:-translate-y-0.5 shadow-sm"
              >
                <span>Request Full Specification</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right Two-Column Hairline Spec Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 border-t border-[#343759]">
            {BROCHURE_SPECIFICATIONS.map((spec, idx) => (
              <MotionItem
                key={spec.category}
                delay={(idx % 4) * 0.05}
                className={`flex gap-4 py-6 border-b border-[#343759] ${
                  idx % 2 === 0 ? 'sm:pr-6 sm:border-r sm:border-[#343759]' : 'sm:pl-6'
                }`}
              >
                <span className="font-serif text-sm text-[#e3c383] shrink-0 pt-0.5 font-semibold">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="space-y-1.5">
                  <h4 className="text-xs font-sans font-bold uppercase tracking-[0.16em] text-[#e3c383]">
                    {spec.category}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#cdd3e4] font-light leading-relaxed">
                    {spec.detail}
                  </p>
                </div>
              </MotionItem>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
