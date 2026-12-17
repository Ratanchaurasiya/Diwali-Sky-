'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Check, ArrowRight, Video, Flame, Zap, Sun, Car } from 'lucide-react';
import TypewriterTitle from '@/components/common/TypewriterTitle';
import { MotionCard, MotionItem, ParallaxFrame } from '@/components/common/MotionPrimitives';
import { LIFESTYLE_PILLARS } from '@/lib/diwaliSkyzData';
import { getImageDimensions } from '@/utils/responsiveImage';

const BADGES = [
  { metric: '4 Flats', label: 'Per Floor • Corner Units' },
  { metric: '80 Ft.', label: 'Between Two Towers' },
  { metric: '67%', label: 'Open Green Environment' },
];

const AMENITY_PILLARS = [
  { icon: Video, label: '24×7 CCTV Surveillance' },
  { icon: Flame, label: 'Fire Safety (Govt. Norms)' },
  { icon: Zap, label: 'DG Backup (Common Use)' },
  { icon: Sun, label: 'Solar Panels (Common Use)' },
  { icon: Car, label: 'Double Basement Parking' },
];

export default function LifestyleSection() {
  return (
    <section id="lifestyle" className="py-20 sm:py-24 relative bg-white border-t border-[#d8deeb]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16 sm:space-y-20">
        {/* Centered Editorial Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="editorial-eyebrow text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#c49a52] justify-center">
            PURE RESIDENCE • BETTER LIVING
          </span>
          <TypewriterTitle
            as="h2"
            className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#181a2f] tracking-tight block"
          >
            Spaces Made For <span className="italic text-[#c49a52]">Pure Living</span>
          </TypewriterTitle>
          <p className="text-sm sm:text-base text-[#4b516b] font-light leading-relaxed">
            Every corner at DIWALI SKYZ is thoughtfully planned to bring morning sunlight, quiet privacy, and a close-knit community feel to your family home.
          </p>
        </div>

        {/* Alternating Editorial Split Showcases with Parallax */}
        <div className="space-y-16 sm:space-y-20">
          {LIFESTYLE_PILLARS.map((pillar, idx) => {
            const badge = BADGES[idx] || BADGES[0];
            const isReversed = idx % 2 === 1;
            const imgDim = getImageDimensions(pillar.image);
            return (
              <article
                key={pillar.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center"
              >
                {/* Visual Card with Scroll Parallax */}
                <MotionCard
                  delay={0.05}
                  hoverY={-4}
                  className={`lg:col-span-6 relative rounded-2xl overflow-hidden border border-[#d8deeb] bg-[#f3f5fa] shadow-sm group ${
                    isReversed ? 'lg:order-2' : ''
                  }`}
                >
                  <ParallaxFrame offset={28} className="aspect-[5/4] sm:aspect-[4/3] w-full">
                    <Image
                      src={pillar.image}
                      alt={pillar.title}
                      width={imgDim.width}
                      height={imgDim.height}
                      sizes="(max-width: 1023px) 100vw, 50vw"
                      className="w-full h-[116%] -mt-[8%] object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                  </ParallaxFrame>
                  <div className="absolute right-4 bottom-4 sm:right-6 sm:bottom-6 bg-[#22233b]/95 backdrop-blur-md border border-[#3a3d63] rounded-xl px-4 py-3 sm:px-5 sm:py-4 shadow-lg">
                    <strong className="block font-serif text-2xl sm:text-3xl font-bold leading-none text-[#e3c383]">
                      {badge.metric}
                    </strong>
                    <span className="block text-[10px] sm:text-[11px] font-sans uppercase tracking-[0.12em] text-[#d4daeb] mt-1">
                      {badge.label}
                    </span>
                  </div>
                </MotionCard>

                {/* Narrative & Checklist */}
                <MotionItem delay={0.12} className={`lg:col-span-6 space-y-5 ${isReversed ? 'lg:order-1' : ''}`}>
                  <span className="editorial-eyebrow text-[11px] font-sans font-bold uppercase tracking-[0.22em] text-[#c49a52]">
                    {pillar.tag}
                  </span>
                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#181a2f] leading-tight">
                    {pillar.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#4b516b] font-light leading-relaxed">
                    {pillar.description}
                  </p>

                  <ul className="space-y-3 pt-1">
                    {pillar.points.map((point, pIdx) => (
                      <li key={pIdx} className="flex items-start gap-3 text-sm text-[#181a2f] font-medium">
                        <span className="w-6 h-6 rounded-full bg-[#eef2f9] text-[#22233b] flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-3.5 h-3.5 stroke-[2.4] text-[#c49a52]" />
                        </span>
                        <span className="leading-relaxed">{point}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-2">
                    <Link
                      href="/contact"
                      className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#22233b] hover:bg-[#c49a52] text-white text-xs font-semibold uppercase tracking-[0.18em] transition-all hover:-translate-y-0.5 shadow-sm"
                    >
                      <span>Experience DIWALI SKYZ</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </MotionItem>
              </article>
            );
          })}
        </div>

        {/* Verified Security & Infrastructure Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4 pt-4">
          {AMENITY_PILLARS.map(({ icon: IconComp, label }, idx) => (
            <MotionCard
              key={label}
              delay={idx * 0.05}
              hoverY={-3}
              className="flex items-center gap-3 p-4 rounded-xl bg-[#f3f5fa] border border-[#d8deeb] hover:border-[#c49a52] transition-colors"
            >
              <IconComp className="w-5 h-5 text-[#c49a52] shrink-0" />
              <span className="text-xs font-semibold text-[#181a2f] leading-snug">{label}</span>
            </MotionCard>
          ))}
        </div>
      </div>
    </section>
  );
}
