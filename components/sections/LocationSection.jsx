'use client';

import { MapPin, Navigation, ArrowUpRight, Landmark } from 'lucide-react';
import TypewriterTitle from '@/components/common/TypewriterTitle';
import GoogleMapCard from '@/components/sections/GoogleMapCard';
import { MotionCard } from '@/components/common/MotionPrimitives';
import { LOCATION_LANDMARKS, PROJECT_INFO } from '@/lib/diwaliSkyzData';

export default function LocationSection() {
  return (
    <section id="location" className="py-24 relative bg-[#f3f5fa] border-t border-[#d8deeb]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-14">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#d8deeb] pb-8">
          <div className="space-y-3 max-w-2xl">
            <span className="text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#c49a52] block">
              LOCATION ADVANTAGES
            </span>
            <TypewriterTitle
              as="h2"
              className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#181a2f] tracking-tight block"
            >
              Vaishnodevi Circle, <span className="text-[#c49a52]">Ahmedabad.</span>
            </TypewriterTitle>
            <p className="text-sm sm:text-base text-[#4b516b] font-light leading-relaxed">
              Positioned beside Tragad Underpass in Ahmedabad&apos;s prized Vaishnodevi Circle belt — offering seamless connectivity to SG Highway, Gandhinagar, Science City, and Ahmedabad Airport alongside pure residential calm.
            </p>
          </div>

          <a
            href={PROJECT_INFO.media.googleMapsShortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#22233b] text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#c49a52] transition-colors shrink-0 shadow-sm"
          >
            <Navigation className="w-4 h-4 text-[#e3c383]" />
            <span>Open Google Maps Directions</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        {/* Main Grid: Equal-Height Map Card + Landmarks */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <MotionCard delay={0.05} hoverY={0} className="lg:col-span-7 flex flex-col">
            <GoogleMapCard />
          </MotionCard>

          <div className="lg:col-span-5 flex flex-col">
            <MotionCard
              delay={0.12}
              hoverY={0}
              className="h-full p-6 bg-white border border-[#d8deeb] rounded-2xl shadow-sm flex flex-col gap-5"
            >
              <div className="flex items-start gap-3 border-b border-[#d8deeb] pb-4 shrink-0">
                <MapPin className="w-5 h-5 text-[#c49a52] shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-[#c49a52] block">
                    OFFICIAL SITE ADDRESS
                  </span>
                  <p className="text-sm font-serif font-bold text-[#181a2f] mt-1 leading-relaxed">
                    {PROJECT_INFO.address}
                  </p>
                </div>
              </div>

              <div className="flex-1 flex flex-col gap-3">
                <span className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-[#646b86] block shrink-0">
                  SURROUNDING NEIGHBORHOOD LANDMARKS
                </span>
                <div className="flex-1 flex flex-col justify-between gap-2.5">
                  {LOCATION_LANDMARKS.map((lm, idx) => (
                    <MotionCard
                      key={lm.name}
                      delay={idx * 0.04}
                      hoverY={-2}
                      className="p-3.5 bg-[#f3f5fa] border border-[#d8deeb] hover:border-[#c49a52] rounded-xl flex items-start gap-3 transition-colors"
                    >
                      <Landmark className="w-4 h-4 text-[#c49a52] shrink-0 mt-0.5" />
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs sm:text-sm font-bold text-[#181a2f]">{lm.name}</h4>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#c49a52]">
                            • {lm.category}
                          </span>
                        </div>
                        <p className="text-xs text-[#4b516b] font-light mt-0.5">{lm.detail}</p>
                      </div>
                    </MotionCard>
                  ))}
                </div>
              </div>
            </MotionCard>
          </div>
        </div>
      </div>
    </section>
  );
}
