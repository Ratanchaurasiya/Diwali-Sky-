'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { MapPin, Navigation, ArrowUpRight, ShieldCheck, Map, Loader2 } from 'lucide-react';
import { PROJECT_INFO } from '@/lib/diwaliSkyzData';

const GlobeFallback = () => (
  <div className="w-full h-full min-h-[380px] sm:min-h-[440px] lg:min-h-[460px] bg-[#070E1A] flex flex-col items-center justify-center gap-2 text-[#CBD9F0]">
    <Loader2 className="w-6 h-6 text-[#c49a52] animate-spin" />
    <span className="text-[11px] uppercase tracking-widest">Loading 3D Earth...</span>
  </div>
);

const EarthGlobe3D = dynamic(() => import('@/components/3d/EarthGlobe3D'), {
  ssr: false,
  loading: () => <GlobeFallback />,
});

const GoogleMapCard = () => {
  const [mapView, setMapView] = useState('google'); // 'google' (Primary) | 'globe' (Secondary)

  return (
    <div className="h-full bg-white border border-[#d8deeb] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-sm">
      {/* Header Bar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 border-b border-[#d8deeb] pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#f3f5fa] border border-[#c49a52]/40 text-[#c49a52] flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h4 className="text-base font-bold text-[#181a2f] font-serif tracking-tight">
              DIWALI SKYZ Site Location
            </h4>
            <p className="text-xs text-[#646b86] mt-0.5">
              Vaishnodevi Circle, Ahmedabad
            </p>
          </div>
        </div>

        {/* Two-Option Toggle Tabs: Interactive Map (Primary) & 3D Globe View (Secondary) */}
        <div
          role="tablist"
          aria-label="Map view options"
          className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex items-center bg-[#f3f5fa] border border-[#d8deeb] rounded-lg p-0.5 self-start xl:self-auto shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mapView === 'google'}
            onClick={() => setMapView('google')}
            className={`px-3 sm:px-4 py-1.5 rounded-md text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider cursor-pointer transition-colors whitespace-nowrap text-center shrink-0 ${
              mapView === 'google' ? 'bg-[#22233b] text-white' : 'text-[#4b516b] hover:text-[#181a2f]'
            }`}
          >
            Interactive Map
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mapView === 'globe'}
            onClick={() => setMapView('globe')}
            className={`px-3 sm:px-4 py-1.5 rounded-md text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider cursor-pointer transition-colors whitespace-nowrap text-center shrink-0 ${
              mapView === 'globe' ? 'bg-[#22233b] text-white' : 'text-[#4b516b] hover:text-[#181a2f]'
            }`}
          >
            3D Globe View
          </button>
        </div>
      </div>

      {/* Prominent Viewing Area — Interactive Map (Default) or Lazy-Loaded 3D Globe View */}
      <div className="relative overflow-hidden rounded-xl flex-1 min-h-[380px] sm:min-h-[440px] lg:min-h-[460px] border border-[#d8deeb] bg-white">
        {mapView === 'google' ? (
          <iframe
            title="DIWALI SKYZ Vaishnodevi Circle Google Map"
            src={PROJECT_INFO.media.googleMapsEmbedUrl}
            className="w-full h-full min-h-[380px] sm:min-h-[440px] lg:min-h-[460px] border-0 bg-white touch-pan-x touch-pan-y"
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        ) : (
          <EarthGlobe3D />
        )}
      </div>

      {/* Directions Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 p-3 bg-[#f3f5fa] border border-[#d8deeb] rounded-xl text-xs">
        <div className="flex items-center gap-2 text-[#393d58]">
          <Navigation className="w-3.5 h-3.5 text-[#c49a52] shrink-0" />
          <span className="text-[11px] font-sans font-medium">
            Beside Tragad Underpass, Vaishnodevi Circle
          </span>
        </div>

        <a
          href={PROJECT_INFO.media.googleMapsShortUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#22233b] text-white text-[11px] font-semibold uppercase tracking-wider hover:bg-[#c49a52] transition-colors whitespace-nowrap"
        >
          <Map className="w-3.5 h-3.5" />
          <span>Get Directions</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Quick Location Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="p-3 bg-[#f3f5fa] border border-[#d8deeb] rounded-xl">
          <span className="text-[10px] font-sans font-bold text-[#646b86] uppercase block">
            Junction &amp; Corridor
          </span>
          <span className="text-xs font-semibold text-[#181a2f] mt-0.5 block">
            Vaishnodevi Circle • Ahmedabad
          </span>
        </div>
        <div className="p-3 bg-[#f3f5fa] border border-[#d8deeb] rounded-xl flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-sans font-bold text-[#646b86] uppercase block">
              Site Visits
            </span>
            <span className="text-xs font-semibold text-[#181a2f] mt-0.5 block">
              Daily 10:00 AM – 7:00 PM
            </span>
          </div>
          <ShieldCheck className="w-4 h-4 text-[#c49a52] shrink-0" />
        </div>
      </div>
    </div>
  );
};

export default GoogleMapCard;
