'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import TypewriterTitle from '@/components/common/TypewriterTitle';
import { DEFAULT_SITE_URL } from '@/config/routeMeta';

export default function PageBanner({
  eyebrow,
  title,
  accent,
  description,
  breadcrumbLabel,
  badges = [],
  actions = null,
}) {
  const pathname = usePathname() || '/';
  const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${DEFAULT_SITE_URL}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: breadcrumbLabel,
        item: `${DEFAULT_SITE_URL}${normalizedPath}`,
      },
    ],
  };

  return (
    <section className="relative pt-28 sm:pt-36 pb-14 sm:pb-16 bg-[#16182c] text-[#f3f5fa] border-b border-[#2d3052] overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, rgba(196, 154, 82, 0.25), transparent 45%), radial-gradient(circle at 80% 70%, rgba(196, 154, 82, 0.16), transparent 45%)',
        }}
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-5">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#a7aec4]">
          <Link href="/" className="hover:text-[#e3c383] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-[#646b86]" aria-hidden="true" />
          <span className="text-[#e3c383] font-medium">{breadcrumbLabel}</span>
        </nav>

        <div className="max-w-3xl space-y-4">
          {eyebrow && (
            <span className="editorial-eyebrow text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#e3c383]">
              {eyebrow}
            </span>
          )}
          <TypewriterTitle
            as="h1"
            className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-white tracking-tight block leading-[1.08]"
          >
            {title}{' '}
            {accent && <span className="italic text-[#e3c383] font-medium">{accent}</span>}
          </TypewriterTitle>
          {description && (
            <p className="text-sm sm:text-base text-[#c8cee0] font-light leading-relaxed max-w-2xl">
              {description}
            </p>
          )}
        </div>

        {(badges.length > 0 || actions) && (
          <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
            {badges.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {badges.map((badge) => (
                  <span
                    key={badge}
                    className="px-3.5 py-1.5 rounded-full bg-[#22233b] border border-[#343759] text-[11px] font-sans uppercase tracking-[0.14em] text-[#e3c383]"
                  >
                    {badge}
                  </span>
                ))}
              </div>
            )}
            {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
          </div>
        )}
      </div>
    </section>
  );
}
