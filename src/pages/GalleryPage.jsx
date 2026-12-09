import React from 'react';
import GallerySection from '../components/GallerySection';
import VideoShowcaseSection from '../components/VideoShowcaseSection';
import SiteVisitSection from '../components/SiteVisitSection';

export default function GalleryPage({ onShowToast }) {
  return (
    <div className="pt-20">
      <GallerySection />
      <VideoShowcaseSection />
      <SiteVisitSection onShowToast={onShowToast} />
    </div>
  );
}
