'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';

const CIRCUMFERENCE = 151;

const BackToTop = () => {
  const [visible, setVisible] = useState(false);
  const circleRef = useRef(null);

  useEffect(() => {
    let rafId = null;

    const update = () => {
      rafId = null;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      const nearBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 150;
      const nextVisible = y > 700 && !nearBottom;

      setVisible((prev) => (prev === nextVisible ? prev : nextVisible));

      if (circleRef.current) {
        circleRef.current.style.strokeDashoffset = String(CIRCUMFERENCE - CIRCUMFERENCE * progress);
      }
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={`fixed bottom-[calc(82px+env(safe-area-inset-bottom))] left-3 lg:bottom-[22px] lg:left-[22px] z-[90] w-[48px] h-[48px] lg:w-[52px] lg:h-[52px] rounded-full border-0 bg-[#ffffff] shadow-[0_10px_30px_-10px_rgba(24,26,47,0.35)] grid place-items-center text-[#181a2f] hover:text-[#c49a52] active:scale-95 transition-all duration-300 cursor-pointer ${
        visible ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-90 pointer-events-none'
      }`}
    >
      <svg className="absolute inset-0 -rotate-90 w-[52px] h-[52px]" viewBox="0 0 52 52" aria-hidden="true">
        <circle
          ref={circleRef}
          cx="26"
          cy="26"
          r="24"
          fill="none"
          stroke="#22233b"
          strokeWidth="2"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
        />
      </svg>
      <ArrowUp className="w-5 h-5 stroke-[1.6]" />
    </button>
  );
};

export default BackToTop;
