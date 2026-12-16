import React from 'react';
import { useOutletContext } from 'react-router-dom';
import Hero from '../components/sections/Hero';
import HomeExploreGrid from '../components/sections/HomeExploreGrid';
import HighlightsStats from '../components/sections/HighlightsStats';
import BrochureSection from '../components/sections/BrochureSection';
import SiteVisitSection from '../components/sections/SiteVisitSection';
import ScrollReveal from '../components/common/ScrollReveal';

export default function HomePage() {
  const { onShowToast, onOpenBrochure, onOpenOfferVideo } = useOutletContext();

  return (
    <div>
      {/* 1. Full-Screen Reference Hero + Gold Marquee */}
      <Hero onOpenBrochure={onOpenBrochure} onOpenOfferVideo={onOpenOfferVideo} />

      {/* 2. Curated Multi-Page Navigation Showcase */}
      <ScrollReveal>
        <HomeExploreGrid />
      </ScrollReveal>

      {/* 3. Signature Project Highlights */}
      <ScrollReveal>
        <HighlightsStats />
      </ScrollReveal>

      {/* 4. Official Brochure Preview & Download */}
      <ScrollReveal>
        <BrochureSection onOpenBrochure={onOpenBrochure} />
      </ScrollReveal>

      {/* 5. Book a Site Visit Enquiry */}
      <ScrollReveal>
        <SiteVisitSection onShowToast={onShowToast} />
      </ScrollReveal>
    </div>
  );
}
