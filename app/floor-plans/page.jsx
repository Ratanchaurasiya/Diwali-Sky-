import PageBanner from '@/components/common/PageBanner';
import OpenBrochureButton from '@/components/common/OpenBrochureButton';
import FloorPlansSection from '@/components/sections/FloorPlansSection';
import BrochureSection from '@/components/sections/BrochureSection';
import SiteVisitSection from '@/components/sections/SiteVisitSection';
import ScrollReveal from '@/components/common/ScrollReveal';
import { buildPageMetadata } from '@/config/routeMeta';

export const metadata = buildPageMetadata('/floor-plans');

export default function FloorPlansPage() {
  return (
    <div>
      <PageBanner
        eyebrow="OFFICIAL 260 SQ. YD. ARCHITECTURAL PLANS"
        title="3 BHK King Size"
        accent="Floor Plans"
        description="Inspect the Typical Floor Plan, Ground Floor Layout, and 3 BHK Corner Residence dimensions with 3 master bedrooms and extra-large private balconies."
        breadcrumbLabel="Floor Plans"
        badges={['260 Sq. Yd.', '3 Master Bedrooms', '4 Corner Flats / Floor']}
        actions={<OpenBrochureButton />}
      />

      <ScrollReveal>
        <FloorPlansSection headingAs="h2" />
      </ScrollReveal>

      <ScrollReveal>
        <BrochureSection />
      </ScrollReveal>

      <ScrollReveal>
        <SiteVisitSection />
      </ScrollReveal>
    </div>
  );
}
