import React from 'react';
import { MessageCircle } from 'lucide-react';
import { PROJECT_INFO } from '../data/diwaliSkyzData';

const FloatingWhatsApp = () => {
  return (
    <a
      href={PROJECT_INFO.contact.whatsappHref}
      target="_blank"
      rel="noopener noreferrer"
      className="hidden lg:flex fixed bottom-8 right-8 z-50 group items-center gap-2.5 px-4 py-2.5 bg-white hover:bg-[#F5F1E8] border border-[#DEDAD2] hover:border-[#B69B65] text-[#171717] transition-all duration-300 hover:scale-105 hover:shadow-xl shadow-lg cursor-pointer"
      aria-label="WhatsApp DIWALI SKYZ"
    >
      <div className="relative flex items-center justify-center shrink-0 text-[#B69B65] group-hover:scale-110 transition-transform">
        <MessageCircle className="w-4 h-4" />
      </div>
      <span className="text-[11px] font-sans font-semibold uppercase tracking-[0.15em] text-[#4B4842] group-hover:text-[#171717] select-none whitespace-nowrap">
        WhatsApp • +91 99984 09309
      </span>
    </a>
  );
};

export default FloatingWhatsApp;
