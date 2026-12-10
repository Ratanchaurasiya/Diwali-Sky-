import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

const BackToTop = () => {
  const [state, setState] = useState({ visible: false, progress: 0 });

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      const nearBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 150;
      setState({ visible: y > 700 && !nearBottom, progress: p });
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!state.visible) return null;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      className="fixed bottom-[86px] left-3.5 lg:bottom-[22px] lg:left-[22px] z-[90] w-[52px] h-[52px] rounded-full border-0 bg-[#ffffff] shadow-[0_10px_30px_-10px_rgba(24,26,47,0.35)] grid place-items-center text-[#181a2f] hover:text-[#c49a52] transition-all cursor-pointer animate-fadeIn"
      aria-label="Back to top"
    >
      <svg className="absolute inset-0 -rotate-90 w-[52px] h-[52px]" viewBox="0 0 52 52" aria-hidden="true">
        <circle
          cx="26"
          cy="26"
          r="24"
          fill="none"
          stroke="#22233b"
          strokeWidth="2"
          strokeDasharray="151"
          strokeDashoffset={151 - 151 * state.progress}
        />
      </svg>
      <ArrowUp className="w-5 h-5 stroke-[1.6]" />
    </button>
  );
};

export default BackToTop;
