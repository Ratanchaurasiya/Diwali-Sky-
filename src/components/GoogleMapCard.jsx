import React, { useState } from 'react';
import { MapPin, Navigation, ArrowUpRight, ShieldCheck, Map } from 'lucide-react';
import { PROJECT_INFO } from '../data/diwaliSkyzData';

const GoogleMapCard = () => {
  const [mapView, setMapView] = useState('google'); // 'google' | 'brochure'

  return (
    <div className="bg-white border border-[#DEDAD2] p-5 sm:p-6 space-y-5 shadow-sm">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#DEDAD2] pb-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 bg-[#FAF9F6] border border-[#B69B65]/40 text-[#B69B65] flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-base font-bold text-[#171717] font-serif tracking-tight">
              DIWALI SKYZ Site Location
            </h4>
            <p className="text-xs text-[#77736C] mt-0.5">
              Vaishnodevi Circle • 200 Ft. S.P. Ring Road, Ahmedabad
            </p>
          </div>
        </div>

        {/* Toggle Google Map vs Brochure Map */}
        <div className="inline-flex items-center bg-[#FAF9F6] border border-[#DEDAD2] p-0.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setMapView('google')}
            className={`px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider cursor-pointer transition-colors ${
              mapView === 'google' ? 'bg-[#B69B65] text-white' : 'text-[#5C5852] hover:text-[#171717]'
            }`}
          >
            Interactive Map
          </button>
          <button
            type="button"
            onClick={() => setMapView('brochure')}
            className={`px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider cursor-pointer transition-colors ${
              mapView === 'brochure' ? 'bg-[#B69B65] text-white' : 'text-[#5C5852] hover:text-[#171717]'
            }`}
          >
            Brochure Map
          </button>
        </div>
      </div>

      {/* Map Viewport */}
      <div className="relative overflow-hidden h-[300px] sm:h-[340px] border border-[#DEDAD2] bg-[#FAF9F6]">
        {mapView === 'google' ? (
          <iframe
            title="DIWALI SKYZ Vaishnodevi Circle Google Map"
            src={PROJECT_INFO.media.googleMapsEmbedUrl}
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        ) : (
          <img
            src="/images/brochure-location-map.webp"
            alt="DIWALI SKYZ Official Brochure Key Location Map — Vaishnodevi Circle & 200 Ft. S.P. Ring Road"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain bg-[#F5F1E8]"
          />
        )}

        {/* Directions Overlay Bar */}
        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 p-3 bg-white/95 border border-[#DEDAD2] text-xs shadow-sm">
          <div className="flex items-center gap-2 text-[#3D3A35]">
            <Navigation className="w-3.5 h-3.5 text-[#B69B65] shrink-0" />
            <span className="text-[11px] font-sans font-medium">
              Beside Tragad Underpass, Off. 200 Ft. S.P. Ring Road
            </span>
          </div>

          <a
            href={PROJECT_INFO.media.googleMapsShortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#B69B65] text-white text-[11px] font-semibold uppercase tracking-wider hover:bg-[#A38854] transition-colors"
          >
            <Map className="w-3.5 h-3.5" />
            <span>Get Directions</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Quick Location Badges */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
        <div className="p-3 bg-[#FAF9F6] border border-[#DEDAD2]">
          <span className="text-[10px] font-sans font-bold text-[#77736C] uppercase block">
            Junction & Corridor
          </span>
          <span className="text-xs font-semibold text-[#171717] mt-0.5 block">
            Vaishnodevi Circle & 200 Ft. S.P. Ring Road
          </span>
        </div>
        <div className="p-3 bg-[#FAF9F6] border border-[#DEDAD2] flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-sans font-bold text-[#77736C] uppercase block">
              Site Visits
            </span>
            <span className="text-xs font-semibold text-[#171717] mt-0.5 block">
              Daily 10:00 AM – 7:00 PM
            </span>
          </div>
          <ShieldCheck className="w-4 h-4 text-[#B69B65] shrink-0" />
        </div>
      </div>
    </div>
  );
};

export default GoogleMapCard;
