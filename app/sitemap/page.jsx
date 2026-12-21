import Link from 'next/link';
import { ArrowUpRight, FileText, Globe, Home, LayoutTemplate, ShieldCheck } from 'lucide-react';
import PageBanner from '@/components/common/PageBanner';
import { PROJECT_INFO } from '@/lib/diwaliSkyzData';
import { buildPageMetadata } from '@/config/routeMeta';

export const metadata = buildPageMetadata('/sitemap');

const SITEMAP_SECTIONS = [
  {
    title: 'Project Overview & Living',
    icon: Home,
    links: [
      {
        label: 'Home — DIWALI SKYZ Overview',
        href: '/',
        description: 'Ready-to-move 3 BHK King Size Homes (260 Sq. Yd.) at Vaishnodevi Circle, Ahmedabad.',
      },
      {
        label: 'About DIWALI SKYZ',
        href: '/about',
        description: 'Pure residential sanctuary with 108 corner units, 2 towers, and verified specifications.',
      },
      {
        label: 'Project Highlights & Lifestyle',
        href: '/highlights',
        description: '80 Ft. open space between towers, 3 master bedrooms, and zero commercial spaces.',
      },
      {
        label: 'Location & Connectivity',
        href: '/location',
        description: 'Beside Tragad Underpass off 200 Ft. S.P. Ring Road with seamless city access.',
      },
    ],
  },
  {
    title: 'Plans, Media & Visual Showcase',
    icon: LayoutTemplate,
    links: [
      {
        label: '3 BHK Floor Plans & Dimensions',
        href: '/floor-plans',
        description: 'Typical floor plan, ground layout, and 260 Sq. Yd. corner residence dimensions.',
      },
      {
        label: 'Videos & 360° Virtual Tour',
        href: '/videos',
        description: 'Aerial drone showcase, 3 BHK sample house walkthrough, and interactive 360° tour.',
      },
      {
        label: 'Project Photo Gallery',
        href: '/gallery',
        description: 'Architectural elevations, sample house interiors, entrance lobby, and courtyard views.',
      },
    ],
  },
  {
    title: 'Enquiries & Official Resources',
    icon: FileText,
    links: [
      {
        label: 'Contact & Book a Site Visit',
        href: '/contact',
        description: `Schedule a private walkthrough or call ${PROJECT_INFO.contact.phoneDisplay} (${PROJECT_INFO.contact.hours}).`,
      },
      {
        label: 'Official Project Brochure (PDF)',
        href: PROJECT_INFO.media.brochurePdfUrl,
        description: 'Download the complete DIWALI SKYZ brochure with floor plans and specifications.',
        isExternal: true,
      },
      {
        label: 'XML Sitemap',
        href: '/sitemap.xml',
        description: 'Machine-readable XML sitemap for search engine crawlers.',
        isExternal: true,
      },
    ],
  },
  {
    title: 'Legal & Governance',
    icon: ShieldCheck,
    links: [
      {
        label: 'Terms & Conditions',
        href: '/terms-and-conditions',
        description: 'Website usage terms, RERA compliance notice, and promotional offer terms.',
      },
      {
        label: 'Privacy Policy',
        href: '/privacy-policy',
        description: 'How DIWALI SKYZ collects, uses, and safeguards visitor and enquiry information.',
      },
      {
        label: 'HTML Sitemap',
        href: '/sitemap',
        description: 'Complete categorized directory of all public pages on diwaliskyz.com.',
      },
    ],
  },
];

export default function SitemapPage() {
  return (
    <div>
      <PageBanner
        eyebrow="WEBSITE DIRECTORY"
        title="HTML"
        accent="Sitemap"
        description="Navigate every page, floor plan, visual showcase, and official resource of DIWALI SKYZ at Vaishnodevi Circle, Ahmedabad."
        breadcrumbLabel="Sitemap"
        badges={['All Public Pages', '260 Sq. Yd. 3 BHK', 'Vaishnodevi Circle']}
        actions={
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#c49a52] hover:bg-[#9e7839] text-white text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
          >
            <span>Book Site Visit</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        }
      />

      <section className="py-16 sm:py-20 bg-[#f3f5fa]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {SITEMAP_SECTIONS.map((section) => {
              const Icon = section.icon;
              return (
                <div
                  key={section.title}
                  className="bg-white rounded-2xl border border-[#d8deeb] p-6 sm:p-8 shadow-sm space-y-5"
                >
                  <div className="flex items-center gap-3 pb-4 border-b border-[#d8deeb]">
                    <div className="w-10 h-10 rounded-full bg-[#eef2f9] text-[#22233b] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-[#c49a52]" />
                    </div>
                    <h2 className="text-2xl font-serif font-bold text-[#181a2f]">
                      {section.title}
                    </h2>
                  </div>

                  <ul className="space-y-4">
                    {section.links.map((item) => (
                      <li key={item.href} className="group">
                        {item.isExternal ? (
                          <a
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-base font-semibold text-[#181a2f] group-hover:text-[#c49a52] transition-colors"
                          >
                            <span>{item.label}</span>
                            <ArrowUpRight className="w-4 h-4 text-[#c49a52]" />
                          </a>
                        ) : (
                          <Link
                            href={item.href}
                            className="inline-flex items-center gap-1.5 text-base font-semibold text-[#181a2f] group-hover:text-[#c49a52] transition-colors"
                          >
                            <span>{item.label}</span>
                            <ArrowUpRight className="w-4 h-4 text-[#c49a52] opacity-0 group-hover:opacity-100 transition-opacity" />
                          </Link>
                        )}
                        <p className="text-xs sm:text-sm text-[#4b516b] mt-1 leading-relaxed">
                          {item.description}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <div className="mt-10 p-6 rounded-2xl bg-white border border-[#d8deeb] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Globe className="w-5 h-5 text-[#c49a52] shrink-0" />
              <p className="text-sm text-[#393d58]">
                Looking for the machine-readable crawler index? Access our{' '}
                <a
                  href="/sitemap.xml"
                  className="font-semibold text-[#181a2f] underline decoration-[#c49a52]/60 underline-offset-4 hover:text-[#c49a52]"
                >
                  sitemap.xml
                </a>
                .
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#22233b] hover:text-[#c49a52] transition-colors"
            >
              <span>Return to Home</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
