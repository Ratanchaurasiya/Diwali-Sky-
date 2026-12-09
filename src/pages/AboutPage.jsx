import React, { useState } from 'react';
import AboutSection from '../components/AboutSection';
import HighlightsStats from '../components/HighlightsStats';
import LifestyleSection from '../components/LifestyleSection';
import BrochureSection from '../components/BrochureSection';
import BrochureModal from '../components/BrochureModal';
import TypewriterTitle from '../components/TypewriterTitle';
import { PROJECT_INFO } from '../data/diwaliSkyzData';

export default function AboutPage() {
  const [isBrochureOpen, setIsBrochureOpen] = useState(false);

  return (
    <div className="pt-28 sm:pt-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 text-center space-y-4">
        <span className="text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#B69B65] block">
          SINGLE-PROJECT RESIDENTIAL SANCTUARY
        </span>
        <TypewriterTitle
          as="h1"
          className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#171717] tracking-tight block"
        >
          DIWALI SKYZ — <span className="text-[#B69B65]">Vaishnodevi Circle</span>
        </TypewriterTitle>
        <p className="text-sm sm:text-base text-[#5C5852] max-w-2xl mx-auto font-light leading-relaxed">
          {PROJECT_INFO.sellingProposition}
        </p>
      </div>

      <AboutSection />
      <HighlightsStats />
      <LifestyleSection />
      <BrochureSection onOpenBrochure={() => setIsBrochureOpen(true)} />
      <BrochureModal isOpen={isBrochureOpen} onClose={() => setIsBrochureOpen(false)} />
    </div>
  );
}
