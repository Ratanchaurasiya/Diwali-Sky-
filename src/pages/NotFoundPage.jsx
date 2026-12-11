import React from 'react';
import { ArrowLeft, Home } from 'lucide-react';
import TypewriterTitle from '../components/TypewriterTitle';

export default function NotFoundPage({ onNavigate }) {
  const handleHomeClick = (e) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      onNavigate?.('/');
    }
  };

  return (
    <section className="pt-36 pb-28 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto text-center space-y-6">
      <span className="text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#c49a52] block">
        404 • PAGE NOT FOUND
      </span>
      <TypewriterTitle
        as="h1"
        className="text-4xl sm:text-5xl font-serif font-bold text-[#181a2f] tracking-tight block"
      >
        We couldn&apos;t find that page.
      </TypewriterTitle>
      <p className="text-sm sm:text-base text-[#4b516b] max-w-xl mx-auto leading-relaxed">
        The link you followed may have moved or is no longer available. Explore DIWALI SKYZ ready-to-move 3 BHK homes at Vaishnodevi Circle, Ahmedabad from our main page.
      </p>
      <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
        <a
          href="/"
          onClick={handleHomeClick}
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#22233b] hover:bg-[#c49a52] text-white text-xs font-semibold uppercase tracking-[0.18em] transition-colors shadow-sm"
        >
          <Home className="w-4 h-4" />
          <span>Back to Home</span>
        </a>
        <a
          href="/contact"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
              e.preventDefault();
              onNavigate?.('/contact');
            }
          }}
          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#d8deeb] bg-white hover:border-[#c49a52] text-[#181a2f] text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-[#c49a52]" />
          <span>Book Site Visit</span>
        </a>
      </div>
    </section>
  );
}
