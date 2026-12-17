import React from 'react';
import { PROJECT_INFO } from '../../data/diwaliSkyzData';

const FloatingWhatsApp = () => {
  return (
    <a
      href={PROJECT_INFO.contact.whatsappHref}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed right-3 bottom-[calc(82px+env(safe-area-inset-bottom))] lg:right-[22px] lg:bottom-[22px] z-[90] inline-flex items-center gap-2.5 bg-[#25d366] text-white rounded-full p-[12px] min-w-[48px] min-h-[48px] justify-center lg:py-3 lg:px-[18px] lg:pl-[14px] text-[13px] font-bold shadow-[0_12px_30px_-8px_rgba(37,211,102,0.55)] hover:-translate-y-1 active:scale-95 transition-transform cursor-pointer"
      aria-label="Chat on WhatsApp"
    >
      <svg className="w-6 h-6 fill-white shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.7-1.2 2.2 2.2 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3z" />
      </svg>
      <span className="hidden lg:inline whitespace-nowrap">WhatsApp</span>
    </a>
  );
};

export default FloatingWhatsApp;
