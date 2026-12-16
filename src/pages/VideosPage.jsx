import React from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import PageBanner from '../components/common/PageBanner';
import VideoShowcaseSection from '../components/sections/VideoShowcaseSection';
import VirtualTour360Section from '../components/sections/VirtualTour360Section';
import BrochureSection from '../components/sections/BrochureSection';
import ScrollReveal from '../components/common/ScrollReveal';

export default function VideosPage() {
  const { onOpenBrochure } = useOutletContext();

  return (
    <div>
      <PageBanner
        eyebrow="AERIAL FOOTAGE & INTERACTIVE TOUR"
        title="Videos &"
        accent="360° Virtual Tour"
        description="Explore DIWALI SKYZ from above with our official aerial drone film, walk through the ready 3 BHK sample residence, and rotate around Vaishnodevi Circle in 360°."
        breadcrumbLabel="Videos & 360° Tour"
        badges={['Drone Showcase', 'Sample House Tour', 'Interactive 360° View']}
        actions={
          <Link
            to="/gallery"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#c49a52] hover:bg-[#9e7839] text-white text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
          >
            <span>View Photo Gallery</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        }
      />

      <ScrollReveal>
        <VideoShowcaseSection />
      </ScrollReveal>

      <VirtualTour360Section />

      <ScrollReveal>
        <BrochureSection onOpenBrochure={onOpenBrochure} />
      </ScrollReveal>
    </div>
  );
}
