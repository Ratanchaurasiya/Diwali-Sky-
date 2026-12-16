import React from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import PageBanner from '../components/common/PageBanner';
import HighlightsStats from '../components/sections/HighlightsStats';
import LifestyleSection from '../components/sections/LifestyleSection';
import BrochureSection from '../components/sections/BrochureSection';
import ScrollReveal from '../components/common/ScrollReveal';

export default function HighlightsPage() {
  const { onOpenBrochure } = useOutletContext();

  return (
    <div>
      <PageBanner
        eyebrow="ARCHITECTURAL HIGHLIGHTS & LIFESTYLE"
        title="Space, Privacy &"
        accent="Family Calm."
        description="Thoughtfully planned across 2 residential towers separated by an 80 Ft. open landscaped courtyard — every apartment is a 260 Sq. Yd. corner 3 BHK with 3 master bedrooms."
        breadcrumbLabel="Highlights"
        badges={['80 Ft. Open Space', 'All Corner Flats', '3 Master Bedrooms']}
        actions={
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#c49a52] hover:bg-[#9e7839] text-white text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
          >
            <span>Book Site Visit</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        }
      />

      <ScrollReveal>
        <HighlightsStats />
      </ScrollReveal>

      <ScrollReveal>
        <LifestyleSection />
      </ScrollReveal>

      <ScrollReveal>
        <BrochureSection onOpenBrochure={onOpenBrochure} />
      </ScrollReveal>
    </div>
  );
}
