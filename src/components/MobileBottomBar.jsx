import React from 'react';
import { Phone, MessageCircle, CalendarCheck, Download, MapPin } from 'lucide-react';
import { PROJECT_INFO } from '../data/diwaliSkyzData';

const MobileBottomBar = ({ onNavigate }) => {
  const scrollTo = (hash, fallbackRoute) => {
    const el = document.querySelector(hash);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (onNavigate && fallbackRoute) {
      onNavigate(fallbackRoute);
    }
  };

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#DEDAD2] px-2 py-2 shadow-lg">
      <div className="grid grid-cols-5 gap-1 text-center">
        {/* Call */}
        <a
          href={PROJECT_INFO.contact.phoneHref}
          className="flex flex-col items-center justify-center py-1 text-[#4B4842] hover:text-[#B69B65] transition-colors"
        >
          <Phone className="w-4 h-4 text-[#B69B65]" />
          <span className="text-[10px] font-semibold uppercase mt-1">Call</span>
        </a>

        {/* WhatsApp */}
        <a
          href={PROJECT_INFO.contact.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center py-1 text-[#4B4842] hover:text-[#B69B65] transition-colors"
        >
          <MessageCircle className="w-4 h-4 text-[#B69B65]" />
          <span className="text-[10px] font-semibold uppercase mt-1">WhatsApp</span>
        </a>

        {/* Book Site Visit */}
        <button
          type="button"
          onClick={() => scrollTo('#site-visit', '/contact')}
          className="flex flex-col items-center justify-center py-0.5 text-[#B69B65] cursor-pointer"
        >
          <div className="w-7 h-7 bg-[#B69B65] text-white flex items-center justify-center">
            <CalendarCheck className="w-3.5 h-3.5" />
          </div>
          <span className="text-[10px] font-bold uppercase mt-0.5">Visit</span>
        </button>

        {/* Brochure */}
        <a
          href={PROJECT_INFO.media.brochureLocalPdf}
          download="DIWALI-SKYZ-Official-Brochure.pdf"
          className="flex flex-col items-center justify-center py-1 text-[#4B4842] hover:text-[#B69B65] transition-colors"
        >
          <Download className="w-4 h-4" />
          <span className="text-[10px] font-semibold uppercase mt-1">Brochure</span>
        </a>

        {/* Directions */}
        <a
          href={PROJECT_INFO.media.googleMapsShortUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center py-1 text-[#4B4842] hover:text-[#B69B65] transition-colors"
        >
          <MapPin className="w-4 h-4" />
          <span className="text-[10px] font-semibold uppercase mt-1">Map</span>
        </a>
      </div>
    </div>
  );
};

export default MobileBottomBar;
