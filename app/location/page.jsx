import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import PageBanner from '@/components/common/PageBanner';
import LocationSection from '@/components/sections/LocationSection';
import VirtualTour360Section from '@/components/sections/VirtualTour360Section';
import SiteVisitSection from '@/components/sections/SiteVisitSection';
import ScrollReveal from '@/components/common/ScrollReveal';
import { buildPageMetadata } from '@/config/routeMeta';

export const metadata = buildPageMetadata('/location');

export default function LocationPage() {
  return (
    <div>
      <PageBanner
        eyebrow="VAISHNODEVI CIRCLE • S.P. RING ROAD"
        title="Location &"
        accent="Connectivity"
        description="Positioned beside Tragad Underpass right off 200 Ft. S.P. Ring Road — offering effortless connectivity to SG Highway, Gandhinagar, Science City, and Ahmedabad Airport."
        breadcrumbLabel="Location"
        badges={['200 Ft. S.P. Ring Road', 'Vaishnodevi Junction', 'Beside Tragad Underpass']}
        actions={
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#c49a52] hover:bg-[#9e7839] text-white text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
          >
            <span>Get Directions &amp; Book Visit</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        }
      />

      <ScrollReveal>
        <LocationSection />
      </ScrollReveal>

      <VirtualTour360Section />

      <ScrollReveal>
        <SiteVisitSection />
      </ScrollReveal>
    </div>
  );
}
