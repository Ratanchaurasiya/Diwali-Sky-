import React, { useState } from 'react';
import Hero from '../components/Hero';
import AboutSection from '../components/AboutSection';
import HighlightsStats from '../components/HighlightsStats';
import LifestyleSection from '../components/LifestyleSection';
import VideoShowcaseSection from '../components/VideoShowcaseSection';
import GallerySection from '../components/GallerySection';
import FloorPlansSection from '../components/FloorPlansSection';
import LocationSection from '../components/LocationSection';
import BrochureSection from '../components/BrochureSection';
import BrochureModal from '../components/BrochureModal';
import SiteVisitSection from '../components/SiteVisitSection';
import FaqAccordion from '../components/FaqAccordion';
import ScrollReveal from '../components/ScrollReveal';

export default function HomePage({ onShowToast }) {
  const [isBrochureOpen, setIsBrochureOpen] = useState(false);

  return (
    <div>
      {/* 1. Premium Hero Section */}
      <Hero onOpenBrochure={() => setIsBrochureOpen(true)} />

      {/* 2. About DIWALI SKYZ + Verified Brochure Specifications */}
      <ScrollReveal>
        <AboutSection />
      </ScrollReveal>

      {/* 3. Project Highlights (6 Signature Pillars) */}
      <ScrollReveal>
        <HighlightsStats />
      </ScrollReveal>

      {/* 4. Lifestyle & Pure Residential Experience */}
      <ScrollReveal>
        <LifestyleSection />
      </ScrollReveal>

      {/* 5. Official Project Video & Sample House Walkthrough Video */}
      <ScrollReveal>
        <VideoShowcaseSection />
      </ScrollReveal>

      {/* 6. Project Gallery with Fullscreen Lightbox */}
      <ScrollReveal>
        <GallerySection />
      </ScrollReveal>

      {/* 7. Official Brochure Floor Plans & Apartment Details */}
      <ScrollReveal>
        <FloorPlansSection />
      </ScrollReveal>

      {/* 8. Location Advantages & Interactive Google Map */}
      <ScrollReveal>
        <LocationSection />
      </ScrollReveal>

      {/* 9. Official Brochure Online Preview & Download */}
      <ScrollReveal>
        <BrochureSection onOpenBrochure={() => setIsBrochureOpen(true)} />
      </ScrollReveal>

      {/* 10. Book a Site Visit Enquiry System */}
      <ScrollReveal>
        <SiteVisitSection onShowToast={onShowToast} />
      </ScrollReveal>

      {/* 11. Frequently Asked Questions */}
      <ScrollReveal>
        <FaqAccordion />
      </ScrollReveal>

      {/* Brochure Viewer Modal */}
      <BrochureModal
        isOpen={isBrochureOpen}
        onClose={() => setIsBrochureOpen(false)}
      />
    </div>
  );
}
