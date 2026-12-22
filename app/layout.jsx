import Script from 'next/script';
import { Cormorant_Garamond, Manrope } from 'next/font/google';
import '@/styles/globals.css';
import '@/styles/contentProtection.css';
import MainLayout from '@/layouts/MainLayout';
import { DEFAULT_SITE_URL, buildPageMetadata } from '@/config/routeMeta';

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

const defaultHomeMetadata = buildPageMetadata('/');

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#22233b',
};

export const metadata = {
  metadataBase: new URL(DEFAULT_SITE_URL),
  ...defaultHomeMetadata,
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
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    shortcut: ['/favicon.ico'],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
  },
  other: {
    'geo.region': 'IN-GJ',
    'geo.placename': 'Vaishnodevi Circle, Ahmedabad',
    'geo.position': '23.1335;72.5415',
    ICBM: '23.1335, 72.5415',
  },
};

const GA_MEASUREMENT_ID = /^G-[A-Z0-9]+$/i.test(
  String(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '').trim()
)
  ? String(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID).trim()
  : '';

const SITE_STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${DEFAULT_SITE_URL}/#organization`,
      name: 'D.B. Corporation — Advaitya Projects',
      url: `${DEFAULT_SITE_URL}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${DEFAULT_SITE_URL}/icon-192x192.png`,
        width: 192,
        height: 192,
      },
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: '+91-99984-09309',
        contactType: 'sales',
        email: 'diwaliskyz.official@gmail.com',
        areaServed: 'IN',
        availableLanguage: ['en', 'hi', 'gu'],
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${DEFAULT_SITE_URL}/#website`,
      url: `${DEFAULT_SITE_URL}/`,
      name: 'DIWALI SKYZ',
      description:
        'Ready-to-Move 3 BHK King Size Homes (260 Sq. Yd.) in a Pure Residential Community at Vaishnodevi Circle, Ahmedabad.',
      publisher: {
        '@id': `${DEFAULT_SITE_URL}/#organization`,
      },
      inLanguage: 'en-IN',
    },
    {
      '@type': 'ApartmentComplex',
      '@id': `${DEFAULT_SITE_URL}/#apartment-complex`,
      name: 'DIWALI SKYZ',
      url: `${DEFAULT_SITE_URL}/`,
      description:
        'Ready-to-Move 3 BHK King Size residential apartments with 3 master bedrooms, 260 Sq. Yd. layout, 80 Ft. open space between 2 towers, and 108 pure residential units at Vaishnodevi Circle, Ahmedabad.',
      image: `${DEFAULT_SITE_URL}/images/og-image.jpg`,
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
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`scroll-smooth ${cormorant.variable} ${manrope.variable}`}>
      <body className="bg-[#f3f5fa] text-[#181a2f] font-sans antialiased selection:bg-[#22233b] selection:text-white overflow-x-hidden min-h-screen">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(SITE_STRUCTURED_DATA).replace(/</g, '\\u003c'),
          }}
        />
        {GA_MEASUREMENT_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}',{anonymize_ip:true});`}
            </Script>
          </>
        )}
        <MainLayout>{children}</MainLayout>
        <div id="modal-root" />
      </body>
    </html>
  );
}
