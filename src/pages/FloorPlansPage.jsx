import React, { useState } from 'react';
import FloorPlansSection from '../components/FloorPlansSection';
import BrochureSection from '../components/BrochureSection';
import BrochureModal from '../components/BrochureModal';
import SiteVisitSection from '../components/SiteVisitSection';

export default function FloorPlansPage({ onShowToast }) {
  const [isBrochureOpen, setIsBrochureOpen] = useState(false);

  return (
    <div className="pt-20">
      <FloorPlansSection />
      <BrochureSection onOpenBrochure={() => setIsBrochureOpen(true)} />
      <SiteVisitSection onShowToast={onShowToast} />
      <BrochureModal isOpen={isBrochureOpen} onClose={() => setIsBrochureOpen(false)} />
    </div>
  );
}
