import React from 'react';
import { Home, BedDouble, Maximize2, ShieldCheck, Building2, MapPin } from 'lucide-react';
import AnimatedCounter from './AnimatedCounter';
import TypewriterTitle from './TypewriterTitle';
import { PROJECT_HIGHLIGHTS } from '../data/diwaliSkyzData';

const ICONS = {
  '3-bhk': Home,
  'master-bedrooms': BedDouble,
  'open-space': Maximize2,
  'pure-residential': ShieldCheck,
  'limited-units': Building2,
  'sp-ring-road': MapPin,
};

const HighlightsStats = () => {
  return (
    <section id="highlights" className="py-24 relative bg-[#FAF9F6] border-t border-[#DEDAD2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-14">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#B69B65] block">
            WHY DIWALI SKYZ
          </span>
          <TypewriterTitle
            as="h2"
            className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#171717] tracking-tight block"
          >
            Six Pillars of <span className="text-[#B69B65]">Spacious Living</span>
          </TypewriterTitle>
          <div className="w-12 h-px bg-[#B69B65] mx-auto" />
          <p className="text-sm sm:text-base text-[#5C5852] font-light leading-relaxed">
            Every dimension at DIWALI SKYZ is thoughtfully proportioned for privacy, natural light, and timeless family comfort.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PROJECT_HIGHLIGHTS.map((item, idx) => {
            const IconComp = ICONS[item.id] || Home;
            return (
              <div
                key={item.id}
                className="group p-7 bg-white border border-[#DEDAD2] flex flex-col justify-between hover:border-[#B69B65] hover:shadow-md transition-all duration-300 hover:translate-y-[-2px]"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 bg-[#FAF9F6] border border-[#DEDAD2] text-[#B69B65] flex items-center justify-center group-hover:border-[#B69B65] transition-colors">
                      <IconComp className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    </div>
                    <span className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-[#77736C]">
                      0{idx + 1}
                    </span>
                  </div>

                  <div>
                    <span className="text-2xl sm:text-3xl font-serif font-bold text-[#171717] block">
                      <AnimatedCounter value={item.metric} />
                    </span>
                    <h3 className="text-lg font-bold text-[#171717] font-serif mt-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#B69B65] font-semibold uppercase tracking-wider mt-0.5">
                      {item.subtitle}
                    </p>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[#5C5852] mt-5 pt-4 border-t border-[#DEDAD2] font-light leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HighlightsStats;
