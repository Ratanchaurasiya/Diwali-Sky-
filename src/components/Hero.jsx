import React from 'react';
import { ArrowRight, CalendarCheck, Download, CheckCircle2, MapPin } from 'lucide-react';
import Hero3DBuilding from './3d/Hero3DBuilding';
import TypewriterTitle from './TypewriterTitle';
import AnimatedCounter from './AnimatedCounter';
import { PROJECT_INFO } from '../data/diwaliSkyzData';

const Hero = ({ onOpenBrochure }) => {
  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div id="hero" className="w-full bg-[#FAF9F6] overflow-hidden pt-24 sm:pt-28 pb-16">
      <section className="relative w-full flex flex-col justify-between px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto z-10 space-y-12">
        {/* Top Architectural Project Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 w-full border-b border-[#DEDAD2] pb-3.5 text-[11px] font-sans font-semibold uppercase tracking-[0.22em] text-[#77736C]">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 bg-[#B69B65]" />
            <span className="text-[#171717]">{PROJECT_INFO.positioning}</span>
          </div>

          <div className="flex items-center gap-2 text-[#5C5852]">
            <MapPin className="w-3.5 h-3.5 text-[#B69B65]" />
            <span>Vaishnodevi Circle • 200 Ft. S.P. Ring Road • Ahmedabad</span>
          </div>
        </div>

        {/* Main Hero Editorial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full">
          {/* Left Column */}
          <div className="lg:col-span-6 xl:col-span-7 flex flex-col items-start space-y-6 text-left">
            {/* Ready-to-Move Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#171717] text-[#F5F1E8] text-[11px] font-sans font-bold uppercase tracking-[0.2em]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#B69B65]" />
              <span>Ready-to-Move • 3 BHK King Size Homes</span>
            </div>

            <div className="space-y-3">
              <span className="block text-xs sm:text-sm font-cinzel font-semibold tracking-[0.3em] uppercase text-[#B69B65]">
                DIWALI SKYZ
              </span>
              <TypewriterTitle
                as="h1"
                className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#171717] tracking-tight leading-[1.12] block"
                delay={120}
              >
                {PROJECT_INFO.tagline}
              </TypewriterTitle>
              <p className="text-lg sm:text-xl font-editorial italic text-[#B69B65] tracking-wide pt-1">
                "{PROJECT_INFO.supportingMessage}"
              </p>
            </div>

            {/* Main Selling Proposition */}
            <p className="text-sm sm:text-base text-[#3D3A35] font-light leading-relaxed max-w-xl border-l-2 border-[#B69B65] pl-4">
              {PROJECT_INFO.sellingProposition}
            </p>

            {/* Primary & Secondary Action Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => scrollToSection('highlights')}
                className="group relative overflow-hidden w-full sm:w-auto px-7 py-3.5 bg-[#B69B65] text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#A38854] transition-all flex items-center justify-center gap-2.5 cursor-pointer shadow-sm hover:shadow-md hover:translate-y-[-1px]"
              >
                <span>Explore Project</span>
                <ArrowRight className="w-4 h-4 stroke-[2] group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('site-visit')}
                className="w-full sm:w-auto px-7 py-3.5 bg-[#171717] text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#2F2D29] transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm hover:shadow-md hover:translate-y-[-1px]"
              >
                <CalendarCheck className="w-4 h-4 text-[#B69B65]" />
                <span>Book Site Visit</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenBrochure && onOpenBrochure()}
                className="w-full sm:w-auto px-6 py-3.5 border border-[#DEDAD2] text-[#171717] text-xs font-semibold uppercase tracking-[0.18em] hover:border-[#B69B65] hover:text-[#B69B65] transition-all cursor-pointer flex items-center justify-center gap-2 bg-white shadow-sm"
              >
                <Download className="w-4 h-4 text-[#B69B65]" />
                <span>Brochure</span>
              </button>
            </div>

            {/* Key Project Metrics Strip */}
            <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#DEDAD2]">
              <div className="p-3 bg-white border border-[#DEDAD2] space-y-0.5 hover:border-[#B69B65] transition-colors">
                <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#B69B65] block">Configuration</span>
                <span className="text-base font-serif font-bold text-[#171717] block">
                  <AnimatedCounter value="260 Sq. Yd." />
                </span>
                <span className="text-[10px] text-[#77736C] block">3 BHK King Size</span>
              </div>

              <div className="p-3 bg-white border border-[#DEDAD2] space-y-0.5 hover:border-[#B69B65] transition-colors">
                <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#B69B65] block">Layout</span>
                <span className="text-base font-serif font-bold text-[#171717] block">3 Master</span>
                <span className="text-[10px] text-[#77736C] block">Bedrooms • Corner Flats</span>
              </div>

              <div className="p-3 bg-white border border-[#DEDAD2] space-y-0.5 hover:border-[#B69B65] transition-colors">
                <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#B69B65] block">Spacing</span>
                <span className="text-base font-serif font-bold text-[#171717] block">
                  <AnimatedCounter value="80 Ft." />
                </span>
                <span className="text-[10px] text-[#77736C] block">Between 2 Towers</span>
              </div>

              <div className="p-3 bg-white border border-[#DEDAD2] space-y-0.5 hover:border-[#B69B65] transition-colors">
                <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#B69B65] block">Exclusivity</span>
                <span className="text-base font-serif font-bold text-[#171717] block">
                  <AnimatedCounter value="108 Units" />
                </span>
                <span className="text-[10px] text-[#77736C] block">Pure Residential</span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Architectural Showcase Frame */}
          <div className="lg:col-span-6 xl:col-span-5 w-full">
            <Hero3DBuilding />
          </div>
        </div>
      </section>
    </div>
  );
};

export default Hero;
