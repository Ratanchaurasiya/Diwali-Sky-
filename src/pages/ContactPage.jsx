import React from 'react';
import LocationSection from '../components/LocationSection';
import SiteVisitSection from '../components/SiteVisitSection';
import FaqAccordion from '../components/FaqAccordion';

export default function ContactPage({ onShowToast }) {
  return (
    <div className="pt-20">
      <SiteVisitSection headingAs="h1" onShowToast={onShowToast} />
      <LocationSection />
      <FaqAccordion />
    </div>
  );
}
