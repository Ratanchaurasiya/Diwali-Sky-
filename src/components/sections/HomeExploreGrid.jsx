import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Building2,
  Compass,
  Film,
  Images,
  LayoutTemplate,
  MapPin,
} from 'lucide-react';
import TypewriterTitle from '../common/TypewriterTitle';
import { MotionCard } from '../common/MotionPrimitives';
import { getResponsiveImageProps } from '../../utils/responsiveImage';

const PAGE_CARDS = [
  {
    path: '/about',
    eyebrow: '01 • Architecture & Specs',
    title: 'About DIWALI SKYZ',
    description:
      'Pure residential living with zero commercial spaces, RERA-verified specifications, and 108 exclusive corner homes.',
    image: '/images/aerial-two-towers.webp',
    icon: Building2,
  },
  {
    path: '/highlights',
    eyebrow: '02 • Community & Living',
    title: 'Highlights & Lifestyle',
    description:
      'Experience the 80 Ft. open landscaped courtyard, 3 master bedrooms per residence, and serene family living.',
    image: '/images/courtyard-garden-clubhouse.webp',
    icon: Compass,
  },
  {
    path: '/floor-plans',
    eyebrow: '03 • 260 Sq. Yd. Layouts',
    title: 'Floor Plans & Dimensions',
    description:
      'Inspect Typical Floor, Ground Layout, and 3 BHK King Size Unit plans with interactive zoom and room dimensions.',
    image: '/images/floorplan-typical.webp',
    icon: LayoutTemplate,
  },
  {
    path: '/videos',
    eyebrow: '04 • Aerial & Walkthrough',
    title: 'Videos & 360° Virtual Tour',
    description:
      'Watch the official drone showcase, sample house tour, and navigate the interactive 360° Street View experience.',
    image: '/images/exterior-evening-elevation.webp',
    icon: Film,
  },
  {
    path: '/location',
    eyebrow: '05 • Vaishnodevi Circle',
    title: 'Location & Connectivity',
    description:
      'Right off 200 Ft. S.P. Ring Road beside Tragad Underpass with direct connectivity to SG Highway and Gandhinagar.',
    image: '/images/hero-twins-day.webp',
    icon: MapPin,
  },
  {
    path: '/gallery',
    eyebrow: '06 • Visual Showcase',
    title: 'Project Gallery',
    description:
      'Browse exterior elevations, sample residence interiors, grand entrance lobby, and balcony views in high resolution.',
    image: '/images/interior-living-dining.webp',
    icon: Images,
  },
];

export default function HomeExploreGrid() {
  return (
    <section className="py-20 sm:py-24 bg-white border-t border-[#d8deeb] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-3 max-w-2xl">
            <span className="editorial-eyebrow text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#c49a52]">
              EXPLORE DIWALI SKYZ
            </span>
            <TypewriterTitle
              as="h2"
              className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#181a2f] tracking-tight block leading-[1.1]"
            >
              Discover Every Detail,{' '}
              <span className="italic text-[#c49a52] font-medium">Page by Page.</span>
            </TypewriterTitle>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#22233b] hover:bg-[#c49a52] text-white text-xs font-semibold uppercase tracking-[0.16em] transition-colors self-start md:self-auto"
          >
            <span>Book a Private Visit</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PAGE_CARDS.map((card, index) => {
            const Icon = card.icon;
            return (
              <MotionCard key={card.path} delay={index * 0.05} hoverY={-6} className="h-full">
                <Link
                  to={card.path}
                  className="group h-full flex flex-col rounded-2xl overflow-hidden bg-[#f7f8fc] border border-[#d8deeb] hover:border-[#c49a52] transition-all shadow-sm hover:shadow-xl"
                >
                  <div className="relative h-52 overflow-hidden bg-[#181a2f]">
                    <img
                      src={card.image}
                      {...getResponsiveImageProps(card.image, '(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw')}
                      alt={`${card.title} — DIWALI SKYZ Vaishnodevi Circle`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#16182c]/70 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16182c]/80 backdrop-blur-sm border border-[#c49a52]/40 text-[10px] font-sans uppercase tracking-[0.16em] text-[#e3c383]">
                      <Icon className="w-3 h-3 text-[#c49a52]" />
                      <span>{card.eyebrow}</span>
                    </span>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <h3 className="text-xl font-serif font-bold text-[#181a2f] group-hover:text-[#c49a52] transition-colors">
                        {card.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#4b516b] leading-relaxed">
                        {card.description}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#22233b] group-hover:text-[#c49a52] transition-colors">
                      <span>Explore Page</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </Link>
              </MotionCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
