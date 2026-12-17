import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Calendar } from 'lucide-react';
import { PROJECT_INFO } from '../../data/diwaliSkyzData';

const MobileBottomBar = () => {
  return (
    <div className="lg:hidden fixed left-0 right-0 bottom-0 z-[95] flex gap-2 min-[360px]:gap-2.5 px-3 min-[360px]:px-3.5 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] bg-[#ffffff]/96 backdrop-blur-md border-t border-[#d8deeb] shadow-[0_-6px_20px_rgba(24,26,47,0.08)]">
      <a
        href={PROJECT_INFO.contact.phoneHref}
        className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-1.5 min-[360px]:gap-2 py-3 px-2.5 rounded-full bg-[#22233b] border border-[#22233b] text-white text-[12px] min-[360px]:text-[13px] font-semibold tracking-[0.04em] active:scale-[0.98] transition-transform"
      >
        <Phone className="w-4 h-4 shrink-0" />
        <span>Call Now</span>
      </a>

      <Link
        to="/contact"
        className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-1.5 min-[360px]:gap-2 py-3 px-2.5 rounded-full bg-[#c49a52] border border-[#c49a52] text-white text-[12px] min-[360px]:text-[13px] font-semibold tracking-[0.04em] active:scale-[0.98] transition-transform cursor-pointer"
      >
        <Calendar className="w-4 h-4 shrink-0" />
        <span>Book Visit</span>
      </Link>
    </div>
  );
};

export default MobileBottomBar;
