import React, { useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import TypewriterTitle from './TypewriterTitle';
import { LIFESTYLE_PILLARS } from '../data/diwaliSkyzData';

export default function LifestyleSection() {
  const [activeId, setActiveId] = useState(LIFESTYLE_PILLARS[0].id);
  const currentPillar = LIFESTYLE_PILLARS.find((p) => p.id === activeId) || LIFESTYLE_PILLARS[0];

  return (
    <section id="lifestyle" className="py-24 relative bg-[#F5F1E8] border-t border-[#DEDAD2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-14">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#B69B65] block">
            LIFESTYLE & RESIDENTIAL EXPERIENCE
          </span>
          <TypewriterTitle
            as="h2"
            className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#171717] tracking-tight block"
          >
            Home Feels Different When Made <span className="text-[#B69B65]">Purely For Living</span>
          </TypewriterTitle>
          <div className="w-12 h-px bg-[#B69B65] mx-auto" />
          <p className="text-sm sm:text-base text-[#5C5852] font-light leading-relaxed">
            Experience unhurried mornings, sunlit rooms, and peaceful community spaces crafted exclusively for resident families.
          </p>
        </div>

        {/* Selector Tabs */}
        <div className="flex flex-wrap justify-center gap-2">
          {LIFESTYLE_PILLARS.map((pillar) => (
            <button
              key={pillar.id}
              type="button"
              onClick={() => setActiveId(pillar.id)}
              className={`px-5 py-2.5 text-xs font-sans font-semibold uppercase tracking-[0.18em] transition-all cursor-pointer border ${
                activeId === pillar.id
                  ? 'bg-[#B69B65] text-white border-[#B69B65]'
                  : 'bg-white text-[#5C5852] border-[#DEDAD2] hover:text-[#171717]'
              }`}
            >
              {pillar.tag}
            </button>
          ))}
        </div>

        {/* Active Pillar Showcase Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center p-6 sm:p-10 bg-white border border-[#DEDAD2] shadow-sm">
          {/* Left: Verified Visual */}
          <div className="lg:col-span-6 h-[320px] sm:h-[400px] relative overflow-hidden border border-[#DEDAD2] bg-[#FAF9F6] group">
            <img
              src={currentPillar.image}
              alt={currentPillar.title}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute bottom-4 left-4 right-4 p-3.5 bg-white/95 border border-[#DEDAD2] text-xs shadow-sm">
              <span className="font-sans font-semibold text-[#B69B65] text-[10px] uppercase tracking-wider block">
                DIWALI SKYZ • {currentPillar.tag}
              </span>
              <p className="font-serif font-bold text-[#171717] mt-0.5">{currentPillar.title}</p>
            </div>
          </div>

          {/* Right: Lifestyle Narrative & Points */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-sans font-bold uppercase tracking-[0.2em] text-[#B69B65]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{currentPillar.tag}</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#171717]">
                {currentPillar.title}
              </h3>
              <p className="text-sm text-[#5C5852] font-light leading-relaxed">
                {currentPillar.description}
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {currentPillar.points.map((point, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3.5 bg-[#FAF9F6] border border-[#DEDAD2]">
                  <Check className="w-4 h-4 text-[#B69B65] shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-sm text-[#171717] font-medium">{point}</span>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <a
                href="#site-visit"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#B69B65] text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#A38854] transition-colors"
              >
                <span>Experience DIWALI SKYZ In Person</span>
              </a>
            </div>
          </div>
        </div>

        {/* Brochure Amenities Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            '24x7 CCTV Surveillance',
            'Fire Safety as per Govt. Norms',
            'DG Backup for Common Use',
            'Solar Panels for Common Use',
            'Double Basement Car Parking',
          ].map((amenity) => (
            <div
              key={amenity}
              className="p-4 bg-white border border-[#DEDAD2] text-center flex items-center justify-center"
            >
              <span className="text-xs font-semibold text-[#171717] uppercase tracking-wider">
                {amenity}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
