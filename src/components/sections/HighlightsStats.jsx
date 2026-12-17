import React from 'react';
import { Home, BedDouble, TreePine, ShieldCheck, Building2, MapPin, Sun } from 'lucide-react';
import AnimatedCounter from '../common/AnimatedCounter';
import TypewriterTitle from '../common/TypewriterTitle';
import { MotionCard, ParallaxFrame } from '../common/MotionPrimitives';
import { PROJECT_HIGHLIGHTS } from '../../data/diwaliSkyzData';
import { getResponsiveImageProps } from '../../utils/responsiveImage';

const findHighlight = (id, fallback) =>
  PROJECT_HIGHLIGHTS.find((item) => item.id === id) || fallback;

const HighlightsStats = () => {
  const bhk = findHighlight('3-bhk', {});
  const master = findHighlight('master-bedrooms', {});
  const openSpace = findHighlight('open-space', {});
  const pureResidential = findHighlight('pure-residential', {});
  const limitedUnits = findHighlight('limited-units', {});
  const primeLocation = findHighlight('vaishnodevi-location', {});

  return (
    <section id="highlights" className="py-20 sm:py-24 relative bg-[#f3f5fa] border-t border-[#d8deeb]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12 sm:space-y-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#d8deeb] pb-8">
          <div className="space-y-3 max-w-2xl">
            <span className="editorial-eyebrow text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#c49a52]">
              PROJECT HIGHLIGHTS
            </span>
            <TypewriterTitle
              as="h2"
              className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#181a2f] tracking-tight block"
            >
              Designed Around <span className="italic text-[#c49a52]">Spacious Living</span>
            </TypewriterTitle>
          </div>
          <p className="text-sm sm:text-base text-[#4b516b] font-light leading-relaxed max-w-md">
            Thoughtfully proportioned 3 BHK residences with 80 Ft. open separation, three master bedrooms, and zero commercial disturbance.
          </p>
        </div>

        {/* Luxury Architectural Bento Grid with Scroll Motion */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {/* 2x2 Featured Image Tile with Parallax */}
          <MotionCard
            as="article"
            delay={0.04}
            hoverY={-4}
            className="group relative sm:col-span-2 lg:row-span-2 rounded-2xl overflow-hidden min-h-[340px] sm:min-h-[420px] flex flex-col justify-end text-white bg-[#22233b] shadow-sm border border-[#2d3052]"
          >
            <ParallaxFrame offset={24} className="absolute inset-0">
              <img
                src="/images/aerial-two-towers.webp"
                {...getResponsiveImageProps('/images/aerial-two-towers.webp', '(max-width: 767px) 100vw, 50vw')}
                alt="Aerial view of DIWALI SKYZ two residential towers and 80 Ft. open central courtyard at Vaishnodevi Circle"
                loading="lazy"
                decoding="async"
                className="w-full h-[114%] -mt-[7%] object-cover object-center group-hover:scale-105 transition-transform duration-700"
              />
            </ParallaxFrame>
            <div className="absolute inset-0 bg-gradient-to-t from-[#16182c]/95 via-[#1b1d33]/40 to-transparent pointer-events-none" />
            <div className="relative z-10 p-6 sm:p-8 space-y-2.5">
              <div className="inline-flex items-center gap-2 text-[11px] font-sans font-bold uppercase tracking-[0.22em] text-[#e3c383]">
                <Building2 className="w-4 h-4 text-[#c49a52]" />
                <span>LOW-DENSITY LIVING</span>
              </div>
              <h3 className="text-2xl sm:text-4xl font-serif font-bold text-white leading-tight">
                <AnimatedCounter value={limitedUnits.metric} />. {limitedUnits.title}.
              </h3>
              <p className="text-xs sm:text-sm text-[#d4daeb] font-light leading-relaxed max-w-md">
                {limitedUnits.description}
              </p>
            </div>
          </MotionCard>

          {/* 3 BHK Tile */}
          <MotionCard
            as="article"
            delay={0.08}
            className="group bg-white border border-[#d8deeb] hover:border-[#c49a52] rounded-2xl p-6 sm:p-7 flex flex-col justify-between min-h-[200px] shadow-sm hover:shadow-md transition-colors"
          >
            <div className="w-12 h-12 rounded-full bg-[#eef2f9] text-[#22233b] flex items-center justify-center shrink-0">
              <Home className="w-5 h-5 text-[#c49a52]" />
            </div>
            <div className="pt-6 space-y-1.5">
              <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#181a2f]">
                <AnimatedCounter value={bhk.metric} />
              </h3>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#c49a52]">
                {bhk.subtitle}
              </p>
              <p className="text-xs sm:text-sm text-[#4b516b] font-light leading-relaxed">
                {bhk.description}
              </p>
            </div>
          </MotionCard>

          {/* 3 Master Bedrooms Tile */}
          <MotionCard
            as="article"
            delay={0.12}
            className="group bg-white border border-[#d8deeb] hover:border-[#c49a52] rounded-2xl p-6 sm:p-7 flex flex-col justify-between min-h-[200px] shadow-sm hover:shadow-md transition-colors"
          >
            <div className="w-12 h-12 rounded-full bg-[#eef2f9] text-[#22233b] flex items-center justify-center shrink-0">
              <BedDouble className="w-5 h-5 text-[#c49a52]" />
            </div>
            <div className="pt-6 space-y-1.5">
              <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#181a2f]">
                {master.metric}
              </h3>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#c49a52]">
                {master.title}
              </p>
              <p className="text-xs sm:text-sm text-[#4b516b] font-light leading-relaxed">
                {master.description}
              </p>
            </div>
          </MotionCard>

          {/* Brochure Midnight Navy Contrast Tile — 80 Ft. Open Space */}
          <MotionCard
            as="article"
            delay={0.16}
            className="group bg-[#22233b] border border-[#323557] hover:border-[#c49a52] rounded-2xl p-6 sm:p-7 flex flex-col justify-between min-h-[200px] text-white shadow-sm hover:shadow-md transition-colors"
          >
            <div className="w-12 h-12 rounded-full bg-[#2d3052] text-[#e3c383] flex items-center justify-center shrink-0">
              <TreePine className="w-5 h-5" />
            </div>
            <div className="pt-6 space-y-1.5">
              <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white">
                <AnimatedCounter value={openSpace.metric} />
              </h3>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#e3c383]">
                {openSpace.title}
              </p>
              <p className="text-xs sm:text-sm text-[#c8cee0] font-light leading-relaxed">
                {openSpace.description}
              </p>
            </div>
          </MotionCard>

          {/* 100% Pure Residential Tile */}
          <MotionCard
            as="article"
            delay={0.2}
            className="group bg-white border border-[#d8deeb] hover:border-[#c49a52] rounded-2xl p-6 sm:p-7 flex flex-col justify-between min-h-[200px] shadow-sm hover:shadow-md transition-colors"
          >
            <div className="w-12 h-12 rounded-full bg-[#eef2f9] text-[#22233b] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#c49a52]" />
            </div>
            <div className="pt-6 space-y-1.5">
              <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#181a2f]">
                <AnimatedCounter value={pureResidential.metric} />
              </h3>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#c49a52]">
                {pureResidential.title}
              </p>
              <p className="text-xs sm:text-sm text-[#4b516b] font-light leading-relaxed">
                {pureResidential.description}
              </p>
            </div>
          </MotionCard>

          {/* Wide Tile — Vaishnodevi Circle */}
          <MotionCard
            as="article"
            delay={0.22}
            className="group sm:col-span-2 bg-white border border-[#d8deeb] hover:border-[#c49a52] rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center gap-5 shadow-sm hover:shadow-md transition-colors"
          >
            <div className="w-12 h-12 rounded-full bg-[#eef2f9] text-[#22233b] flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5 text-[#c49a52]" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#181a2f]">
                  {primeLocation.title}
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#eef2f9] text-[#22233b]">
                  {primeLocation.subtitle}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#4b516b] font-light leading-relaxed">
                {primeLocation.description}
              </p>
            </div>
          </MotionCard>

          {/* Wide Tile — All Corner Flats */}
          <MotionCard
            as="article"
            delay={0.26}
            className="group sm:col-span-2 bg-white border border-[#d8deeb] hover:border-[#c49a52] rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center gap-5 shadow-sm hover:shadow-md transition-colors"
          >
            <div className="w-12 h-12 rounded-full bg-[#eef2f9] text-[#22233b] flex items-center justify-center shrink-0">
              <Sun className="w-5 h-5 text-[#c49a52]" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#181a2f]">
                  All Corner Flats for Cross-Ventilation
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#eef2f9] text-[#22233b]">
                  4 Units Per Floor
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#4b516b] font-light leading-relaxed">
                Only 4 corner residences per floor per tower so natural daylight, privacy, and airflow fill every room.
              </p>
            </div>
          </MotionCard>
        </div>
      </div>
    </section>
  );
};

export default HighlightsStats;
