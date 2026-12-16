import React from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import PageBanner from '../components/common/PageBanner';
import GallerySection from '../components/sections/GallerySection';
import BrochureSection from '../components/sections/BrochureSection';
import SiteVisitSection from '../components/sections/SiteVisitSection';
import ScrollReveal from '../components/common/ScrollReveal';

export default function GalleryPage() {
  const { onShowToast, onOpenBrochure } = useOutletContext();

  return (
    <div>
      <PageBanner
        eyebrow="VISUAL SHOWCASE"
        title="Architecture &"
        accent="Interior Gallery"
        description="Browse high-resolution photography of DIWALI SKYZ exterior elevations, 3 BHK sample house interiors, landscaped courtyard garden, and double-height entrance lobby."
        breadcrumbLabel="Gallery"
        badges={['Exterior Elevations', '3 BHK Sample Interiors', '80 Ft. Courtyard']}
        actions={
          <Link
            to="/videos"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#c49a52] hover:bg-[#9e7839] text-white text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
          >
            <span>Watch Project Videos</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        }
      />

      <ScrollReveal>
        <GallerySection headingAs="h2" />
      </ScrollReveal>

      <ScrollReveal>
        <BrochureSection onOpenBrochure={onOpenBrochure} />
      </ScrollReveal>

      <ScrollReveal>
        <SiteVisitSection onShowToast={onShowToast} />
      </ScrollReveal>
    </div>
  );
}
