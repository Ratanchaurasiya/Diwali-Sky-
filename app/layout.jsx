import { Cormorant_Garamond, Manrope } from 'next/font/google';
import '@/styles/globals.css';
import '@/styles/contentProtection.css';
import MainLayout from '@/layouts/MainLayout';
import { DEFAULT_SITE_URL, ROUTE_META } from '@/config/routeMeta';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-manrope',
  display: 'swap',
});

const homeMeta = ROUTE_META['/'];

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#22233b',
};

export const metadata = {
  metadataBase: new URL(DEFAULT_SITE_URL),
  title: homeMeta.title,
  description: homeMeta.description,
  keywords: [
    'Diwali Skyz Ahmedabad',
    'Vaishnodevi Circle',
    'Diwali Skyz Vaishnodevi Circle',
    'Ready to Move 3 BHK Ahmedabad',
    '3 BHK Apartments Near Vaishnodevi Circle',
    '3 BHK Apartments Vaishnodevi Circle',
    '3 BHK King Size Homes Ahmedabad',
    'Pure Residential Community Vaishnodevi Junction',
  ],
  authors: [{ name: 'DIWALI SKYZ' }],
  robots: 'index, follow',
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
  },
  alternates: {
    canonical: `${DEFAULT_SITE_URL}/`,
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: `${DEFAULT_SITE_URL}/`,
    title: homeMeta.ogTitle,
    description: homeMeta.ogDescription,
    siteName: 'DIWALI SKYZ',
    images: [
      {
        url: `${DEFAULT_SITE_URL}/images/hero-twins-day.webp`,
        secureUrl: `${DEFAULT_SITE_URL}/images/hero-twins-day.webp`,
        type: 'image/webp',
        width: 1344,
        height: 756,
        alt: 'DIWALI SKYZ Ready-to-Move 3 BHK Twin Towers at Vaishnodevi Circle, Ahmedabad',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: homeMeta.twitterTitle,
    description: homeMeta.twitterDescription,
    images: [
      {
        url: `${DEFAULT_SITE_URL}/images/hero-twins-day.webp`,
        alt: 'DIWALI SKYZ Ready-to-Move 3 BHK Twin Towers at Vaishnodevi Circle, Ahmedabad',
      },
    ],
  },
  other: {
    'geo.region': 'IN-GJ',
    'geo.placename': 'Vaishnodevi Circle, Ahmedabad',
    'geo.position': '23.1335;72.5415',
    ICBM: '23.1335, 72.5415',
  },
};

const APARTMENT_COMPLEX_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'ApartmentComplex',
  name: 'DIWALI SKYZ',
  url: 'https://diwaliskyz.com/',
  description:
    'Ready-to-Move 3 BHK King Size residential apartments with 3 master bedrooms, 260 Sq. Yd. layout, 80 Ft. open space between 2 towers, and 108 pure residential units at Vaishnodevi Circle, Ahmedabad.',
  identifier: 'PR/GJ/AHMEDABAD/AHMEDABAD CITY/AUDA/RAA12641/161123',
  image: 'https://diwaliskyz.com/images/hero-twins-day.webp',
  telephone: '+919998409309',
  email: 'diwaliskyz.official@gmail.com',
  numberOfAccommodationUnits: 108,
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 23.1335,
    longitude: 72.5415,
  },
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Beside Tragad Underpass, Nr. Ratna Paradise, Vaishnodevi Circle',
    addressLocality: 'Ahmedabad',
    addressRegion: 'Gujarat',
    postalCode: '382421',
    addressCountry: 'IN',
  },
  hasMap: 'https://maps.app.goo.gl/Xm5vzc9yoyW9eA1Z9?g_st=iw',
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: [
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday',
    ],
    opens: '10:00',
    closes: '19:00',
  },
  amenityFeature: [
    { '@type': 'LocationFeatureSpecification', name: 'Pure Residential Community', value: true },
    { '@type': 'LocationFeatureSpecification', name: '80 Ft. Open Space Between Two Towers', value: true },
    { '@type': 'LocationFeatureSpecification', name: '3 Master Bedrooms', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Double Basement Car Parking', value: true },
  ],
};

const FAQ_PAGE_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Is DIWALI SKYZ ready to move in?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes, DIWALI SKYZ is Ready-to-Move at Vaishnodevi Circle, Ahmedabad. You can visit the site and inspect the actual 3 BHK sample house and tower surroundings in person.',
      },
    },
    {
      '@type': 'Question',
      name: 'What is the apartment configuration and size?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Every apartment at DIWALI SKYZ is a 3 BHK King Size residence measuring 260 Sq. Yd., featuring 3 master bedrooms, a large living-dining area, kitchen with store and wash area, and an extra-large private balcony.',
      },
    },
    {
      '@type': 'Question',
      name: 'Are there any commercial shops in the project?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'No. DIWALI SKYZ is a 100% pure residential community with zero commercial spaces, ensuring peaceful, private, and family-focused living.',
      },
    },
    {
      '@type': 'Question',
      name: 'How many towers and units are in DIWALI SKYZ?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'There are only 2 residential towers (Tower A & Tower B) with a total of 108 units—just 4 corner flats per floor—separated by an 80 ft. open landscaped space.',
      },
    },
    {
      '@type': 'Question',
      name: 'What is the Gujarat RERA registration number?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'DIWALI SKYZ is registered under Gujarat RERA with registration number PR/GJ/AHMEDABAD/AHMEDABAD CITY/AUDA/RAA12641/161123.',
      },
    },
    {
      '@type': 'Question',
      name: 'How can I book a site visit or download the brochure?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'You can book a site visit directly using the enquiry form on this page, unlock the official PDF brochure in one step, or call/WhatsApp +91 999 8 409 309 daily between 10:00 AM and 7:00 PM.',
      },
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`scroll-smooth ${cormorant.variable} ${manrope.variable}`}>
      <body className="bg-[#f3f5fa] text-[#181a2f] font-sans antialiased selection:bg-[#22233b] selection:text-white overflow-x-hidden min-h-screen">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(APARTMENT_COMPLEX_JSON_LD) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_PAGE_JSON_LD) }}
        />
        <MainLayout>{children}</MainLayout>
        <div id="modal-root" />
      </body>
    </html>
  );
}
