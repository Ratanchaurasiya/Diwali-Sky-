import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { Download } from 'lucide-react';
import PageBanner from '../components/common/PageBanner';
import FloorPlansSection from '../components/sections/FloorPlansSection';
import BrochureSection from '../components/sections/BrochureSection';
import SiteVisitSection from '../components/sections/SiteVisitSection';
import ScrollReveal from '../components/common/ScrollReveal';

export default function FloorPlansPage() {
  const { onShowToast, onOpenBrochure } = useOutletContext();

  return (
    <div>
      <PageBanner
        eyebrow="OFFICIAL 260 SQ. YD. ARCHITECTURAL PLANS"
        title="3 BHK King Size"
        accent="Floor Plans"
        description="Inspect the Typical Floor Plan, Ground Floor Layout, and 3 BHK Corner Residence dimensions with 3 master bedrooms and extra-large private balconies."
        breadcrumbLabel="Floor Plans"
        badges={['260 Sq. Yd.', '3 Master Bedrooms', '4 Corner Flats / Floor']}
        actions={
          <button
            type="button"
            onClick={onOpenBrochure}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#c49a52] hover:bg-[#9e7839] text-white text-xs font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Brochure</span>
          </button>
        }
      />

      <ScrollReveal>
        <FloorPlansSection headingAs="h2" onOpenBrochure={onOpenBrochure} />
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
