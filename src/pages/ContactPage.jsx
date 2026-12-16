import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { Phone } from 'lucide-react';
import PageBanner from '../components/common/PageBanner';
import SiteVisitSection from '../components/sections/SiteVisitSection';
import LocationSection from '../components/sections/LocationSection';
import FaqAccordion from '../components/sections/FaqAccordion';
import ScrollReveal from '../components/common/ScrollReveal';
import { PROJECT_INFO } from '../data/diwaliSkyzData';

export default function ContactPage() {
  const { onShowToast } = useOutletContext();

  return (
    <div>
      <PageBanner
        eyebrow="PRIVATE SITE VISIT & ENQUIRIES"
        title="Contact"
        accent="DIWALI SKYZ"
        description="Schedule your private walkthrough of the ready 3 BHK sample residence at Vaishnodevi Circle, Ahmedabad, or speak directly with our sales team daily from 10:00 AM to 7:00 PM."
        breadcrumbLabel="Contact"
        badges={['Daily 10:00 AM – 7:00 PM', 'Ready-to-Move Sample House', 'Direct Developer Team']}
        actions={
          <a
            href={PROJECT_INFO.contact.phoneHref}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#c49a52] hover:bg-[#9e7839] text-white text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
          >
            <Phone className="w-4 h-4" />
            <span>{PROJECT_INFO.contact.phoneDisplay}</span>
          </a>
        }
      />

      <SiteVisitSection headingAs="h2" onShowToast={onShowToast} />

      <ScrollReveal>
        <LocationSection />
      </ScrollReveal>

      <ScrollReveal>
        <FaqAccordion />
      </ScrollReveal>
    </div>
  );
}
