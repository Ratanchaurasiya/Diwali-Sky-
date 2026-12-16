import React from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import PageBanner from '../components/common/PageBanner';
import AboutSection from '../components/sections/AboutSection';
import BrochureSection from '../components/sections/BrochureSection';
import ScrollReveal from '../components/common/ScrollReveal';
import { PROJECT_INFO } from '../data/diwaliSkyzData';

export default function AboutPage() {
  const { onOpenBrochure } = useOutletContext();

  return (
    <div>
      <PageBanner
        eyebrow="PURE RESIDENTIAL SANCTUARY"
        title="About"
        accent="DIWALI SKYZ"
        description={PROJECT_INFO.sellingProposition}
        breadcrumbLabel="About"
        badges={['108 Pure Residential Units', 'Only 2 Towers', 'Zero Commercial Spaces']}
        actions={
          <Link
            to="/floor-plans"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#c49a52] hover:bg-[#9e7839] text-white text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
          >
            <span>View Floor Plans</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        }
      />

      <ScrollReveal>
        <AboutSection />
      </ScrollReveal>

      <ScrollReveal>
        <BrochureSection onOpenBrochure={onOpenBrochure} />
      </ScrollReveal>
    </div>
  );
}
