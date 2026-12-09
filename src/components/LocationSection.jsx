import React from 'react';
import { MapPin, Navigation, ArrowUpRight, Landmark } from 'lucide-react';
import TypewriterTitle from './TypewriterTitle';
import GoogleMapCard from './GoogleMapCard';
import { LOCATION_LANDMARKS, PROJECT_INFO } from '../data/diwaliSkyzData';

export default function LocationSection() {
  return (
    <section id="location" className="py-24 relative bg-[#FAF9F6] border-t border-[#DEDAD2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-14">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#DEDAD2] pb-8">
          <div className="space-y-3 max-w-2xl">
            <span className="text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#B69B65] block">
              LOCATION ADVANTAGES
            </span>
            <TypewriterTitle
              as="h2"
              className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#171717] tracking-tight block"
            >
              Vaishnodevi Circle. <span className="text-[#B69B65]">200 Ft. S.P. Ring Road.</span>
            </TypewriterTitle>
            <p className="text-sm sm:text-base text-[#5C5852] font-light leading-relaxed">
              Strategically positioned at Vaishnodevi Junction beside Tragad Underpass — uniting effortless city-wide connectivity with pure residential calm.
            </p>
          </div>

          <a
            href={PROJECT_INFO.media.googleMapsShortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#B69B65] text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#A38854] transition-colors shrink-0 shadow-sm"
          >
            <Navigation className="w-4 h-4" />
            <span>Open Google Maps Directions</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        {/* Main Grid: Map + Landmarks */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <GoogleMapCard />
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="p-6 bg-white border border-[#DEDAD2] space-y-4 shadow-sm">
              <div className="flex items-start gap-3 border-b border-[#DEDAD2] pb-4">
                <MapPin className="w-5 h-5 text-[#B69B65] shrink-0 mt-0.5" />
                <div>
                  <span className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-[#B69B65] block">
                    OFFICIAL SITE ADDRESS
                  </span>
                  <p className="text-sm font-serif font-bold text-[#171717] mt-1 leading-relaxed">
                    {PROJECT_INFO.address}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <span className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-[#77736C] block">
                  SURROUNDING NEIGHBORHOOD LANDMARKS
                </span>
                {LOCATION_LANDMARKS.map((lm) => (
                  <div
                    key={lm.name}
                    className="p-3.5 bg-[#FAF9F6] border border-[#DEDAD2] flex items-start gap-3"
                  >
                    <Landmark className="w-4 h-4 text-[#B69B65] shrink-0 mt-0.5" />
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs sm:text-sm font-bold text-[#171717]">{lm.name}</h4>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#B69B65]">
                          • {lm.category}
                        </span>
                      </div>
                      <p className="text-xs text-[#5C5852] font-light mt-0.5">{lm.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
