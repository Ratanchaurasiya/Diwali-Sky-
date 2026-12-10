import React from 'react';
import FloorPlansSection from '../components/FloorPlansSection';
import BrochureSection from '../components/BrochureSection';
import SiteVisitSection from '../components/SiteVisitSection';

export default function FloorPlansPage({ onShowToast, onOpenBrochure }) {
  return (
    <div className="pt-20">
      <FloorPlansSection onOpenBrochure={onOpenBrochure} />
      <BrochureSection onOpenBrochure={onOpenBrochure} />
      <SiteVisitSection onShowToast={onShowToast} />
    </div>
  );
}
