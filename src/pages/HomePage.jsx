import React from 'react';
import Hero from '../components/Hero';
import AboutSection from '../components/AboutSection';
import HighlightsStats from '../components/HighlightsStats';
import LifestyleSection from '../components/LifestyleSection';
import VideoShowcaseSection from '../components/VideoShowcaseSection';
import GallerySection from '../components/GallerySection';
import FloorPlansSection from '../components/FloorPlansSection';
import VirtualTour360Section from '../components/VirtualTour360Section';
import LocationSection from '../components/LocationSection';
import BrochureSection from '../components/BrochureSection';
import SiteVisitSection from '../components/SiteVisitSection';
import FaqAccordion from '../components/FaqAccordion';
import ScrollReveal from '../components/ScrollReveal';

export default function HomePage({ onShowToast, onOpenBrochure, onOpenOfferVideo }) {
  return (
    <div>
      {/* 1. Full-Screen Reference Hero + Gold Marquee */}
      <Hero onOpenBrochure={onOpenBrochure} onOpenOfferVideo={onOpenOfferVideo} />

      {/* 2. Project Highlights Bento Grid */}
      <ScrollReveal>
        <HighlightsStats />
      </ScrollReveal>

      {/* 3. About DIWALI SKYZ + Dark Verified Specifications */}
      <ScrollReveal>
        <AboutSection />
      </ScrollReveal>

      {/* 4. Lifestyle & Pure Residential Experience */}
      <ScrollReveal>
        <LifestyleSection />
      </ScrollReveal>

      {/* 5. Official Project Video & Sample House Walkthrough Video */}
      <ScrollReveal>
        <VideoShowcaseSection />
      </ScrollReveal>

      {/* 6. Official Brochure Floor Plans & Apartment Details */}
      <ScrollReveal>
        <FloorPlansSection onOpenBrochure={onOpenBrochure} />
      </ScrollReveal>

      {/* 7. Interactive 360° Virtual Tour (Google Maps Street View) */}
      <ScrollReveal>
        <VirtualTour360Section />
      </ScrollReveal>

      {/* 8. Location Advantages & Interactive Google Map */}
      <ScrollReveal>
        <LocationSection />
      </ScrollReveal>

      {/* 9. Project Gallery with Fullscreen Lightbox */}
      <ScrollReveal>
        <GallerySection />
      </ScrollReveal>

      {/* 10. Official Brochure Online Preview & Download */}
      <ScrollReveal>
        <BrochureSection onOpenBrochure={onOpenBrochure} />
      </ScrollReveal>

      {/* 10. Book a Site Visit Enquiry System */}
      <ScrollReveal>
        <SiteVisitSection onShowToast={onShowToast} />
      </ScrollReveal>

      {/* 11. Frequently Asked Questions */}
      <ScrollReveal>
        <FaqAccordion />
      </ScrollReveal>
    </div>
  );
}
