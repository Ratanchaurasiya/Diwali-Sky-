export const DEFAULT_SITE_URL = 'https://diwaliskyz.com';

export const ROUTE_META = {
  '/': {
    title: 'DIWALI SKYZ | 3 BHK Ready-to-Move Homes at Vaishnodevi Circle, Ahmedabad',
    description:
      'DIWALI SKYZ at Vaishnodevi Circle, Ahmedabad — Ready-to-Move 3 BHK King Size Homes with 3 master bedrooms, 260 Sq. Yd. layouts, 80 Ft. open space between 2 towers, and 108 pure residential units.',
    robots: 'index, follow',
    ogTitle: 'DIWALI SKYZ | 3 BHK Ready-to-Move Homes — Vaishnodevi Circle, Ahmedabad',
    ogDescription:
      'READY. PURE RESIDENTIAL. VAISHNODEVI CIRCLE. Spacious 3 BHK with 3 master bedrooms at Vaishnodevi Circle — 260 Sq. Yd. apartments, 80 Ft. open space, and 108 pure residential units.',
    twitterTitle: 'DIWALI SKYZ | Ready-to-Move 3 BHK Homes — Vaishnodevi Circle',
    twitterDescription:
      'A spacious 3 BHK with 3 master bedrooms in a pure residential community at Vaishnodevi Circle, Ahmedabad — and ready to move in.',
  },
  '/about': {
    title: 'About DIWALI SKYZ | Pure Residential 3 BHK at Vaishnodevi Circle, Ahmedabad',
    description:
      'Discover DIWALI SKYZ by Advaitya Projects: 108 pure residential 3 BHK apartments in 2 towers with 80 Ft. open space, verified construction specifications, and Gujarat RERA registration.',
    robots: 'index, follow',
  },
  '/highlights': {
    title: 'Project Highlights & Lifestyle | DIWALI SKYZ — Vaishnodevi Circle, Ahmedabad',
    description:
      'Explore DIWALI SKYZ highlights: 80 Ft. open landscaped space between 2 towers, all corner 260 Sq. Yd. 3 BHK residences, 3 master bedrooms, and zero commercial spaces.',
    robots: 'index, follow',
  },
  '/videos': {
    title: 'Project Videos & 360° Virtual Tour | DIWALI SKYZ — Vaishnodevi Circle',
    description:
      'Watch the DIWALI SKYZ aerial drone showcase, 3 BHK sample house walkthrough video, and explore the interactive 360° virtual tour at Vaishnodevi Circle, Ahmedabad.',
    robots: 'index, follow',
  },
  '/floor-plans': {
    title: 'Floor Plans & Apartment Details | DIWALI SKYZ — 3 BHK 260 Sq. Yd.',
    description:
      'Explore DIWALI SKYZ 3 BHK King Size (260 Sq. Yd.) typical floor plans, ground layout, corner apartment dimensions, 3 master bedrooms, and extra-large balconies.',
    robots: 'index, follow',
  },
  '/location': {
    title: 'Location & Connectivity | DIWALI SKYZ — Vaishnodevi Circle, Ahmedabad',
    description:
      'Located beside Tragad Underpass right off 200 Ft. S.P. Ring Road at Vaishnodevi Circle, Ahmedabad — seamless access to SG Highway, Gandhinagar, and Airport.',
    robots: 'index, follow',
  },
  '/gallery': {
    title: 'Project Gallery | DIWALI SKYZ — Vaishnodevi Circle, Ahmedabad',
    description:
      'Browse DIWALI SKYZ architectural elevations, 3 BHK sample residence interiors, landscaped courtyard garden, and entrance lobby photography.',
    robots: 'index, follow',
  },
  '/contact': {
    title: 'Contact & Book a Site Visit | DIWALI SKYZ — Vaishnodevi Circle, Ahmedabad',
    description:
      'Schedule your DIWALI SKYZ site visit beside Tragad Underpass, Vaishnodevi Circle, Ahmedabad. Call or WhatsApp +91 999 8 409 309 daily 10 AM – 7 PM.',
    robots: 'index, follow',
  },
};

export const NOT_FOUND_META = {
  title: 'Page Not Found | DIWALI SKYZ — Vaishnodevi Circle, Ahmedabad',
  description: ROUTE_META['/'].description,
  robots: 'noindex, follow',
};

export function buildPageMetadata(routeKey) {
  const meta = ROUTE_META[routeKey] || NOT_FOUND_META;
  const canonicalPath = ROUTE_META[routeKey] ? routeKey : '/';
  const canonicalUrl = `${DEFAULT_SITE_URL}${canonicalPath}`;
  const ogImageUrl = `${DEFAULT_SITE_URL}/images/hero-twins-day.webp`;

  return {
    title: meta.title,
    description: meta.description,
    robots: meta.robots,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      url: canonicalUrl,
      title: meta.ogTitle || meta.title,
      description: meta.ogDescription || meta.description,
      siteName: 'DIWALI SKYZ',
      images: [
        {
          url: ogImageUrl,
          secureUrl: ogImageUrl,
          type: 'image/webp',
          width: 1344,
          height: 756,
          alt: 'DIWALI SKYZ Ready-to-Move 3 BHK Twin Towers at Vaishnodevi Circle, Ahmedabad',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: meta.twitterTitle || meta.title,
      description: meta.twitterDescription || meta.description,
      images: [
        {
          url: ogImageUrl,
          alt: 'DIWALI SKYZ Ready-to-Move 3 BHK Twin Towers at Vaishnodevi Circle, Ahmedabad',
        },
      ],
    },
  };
}
