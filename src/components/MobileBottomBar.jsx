import React from 'react';
import { Phone, Calendar } from 'lucide-react';
import { PROJECT_INFO } from '../data/diwaliSkyzData';

const MobileBottomBar = ({ onNavigate }) => {
  const handleBookVisit = () => {
    const el = document.querySelector('#site-visit');
    if (el && onNavigate && window.location.pathname === '/') {
      onNavigate('/#site-visit');
    } else if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (onNavigate) {
      onNavigate('/contact');
    }
  };

  return (
    <div className="lg:hidden fixed left-0 right-0 bottom-0 z-[95] flex gap-2.5 px-3.5 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] bg-[#ffffff]/95 backdrop-blur-md border-t border-[#d8deeb]">
      <a
        href={PROJECT_INFO.contact.phoneHref}
        className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-2.5 rounded-full bg-[#22233b] border border-[#22233b] text-white text-[13px] font-semibold tracking-[0.04em]"
      >
        <Phone className="w-4 h-4" />
        <span>Call Now</span>
      </a>

      <button
        type="button"
        onClick={handleBookVisit}
        className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-2.5 rounded-full bg-[#c49a52] border border-[#c49a52] text-white text-[13px] font-semibold tracking-[0.04em] cursor-pointer"
      >
        <Calendar className="w-4 h-4" />
        <span>Book Visit</span>
      </button>
    </div>
  );
};

export default MobileBottomBar;
