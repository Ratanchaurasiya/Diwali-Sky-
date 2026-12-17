'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Phone } from 'lucide-react';
import BrandLogo from '@/components/branding/BrandLogo';
import AdvaityaLogo from '@/components/branding/AdvaityaLogo';
import { PROJECT_INFO } from '@/lib/diwaliSkyzData';
import { NAV_ITEMS } from '@/config/navigation';

export default function Navbar() {
  const pathname = usePathname() || '/';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(pathname !== '/');

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      setMobileMenuOpen(false);
    });
    return () => cancelAnimationFrame(rafId);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      if (pathname !== '/') {
        setScrolled(true);
        return;
      }
      setScrolled(window.scrollY > 40);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const isRouteActive = (path) => {
    if (path === '/') return pathname === '/';
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[100] pt-[env(safe-area-inset-top)] transition-all duration-400 ${
        mobileMenuOpen
          ? 'text-white bg-transparent shadow-none'
          : scrolled
            ? 'bg-[#fafbfe]/95 backdrop-blur-md shadow-[0_1px_0_#d8deeb] text-[#181a2f]'
            : 'text-white bg-transparent'
      }`}
    >
      <div
        className={`w-[min(1260px,calc(100%-20px))] sm:w-[min(1260px,calc(100%-40px))] mx-auto flex items-center justify-between gap-2 sm:gap-4 xl:gap-6 transition-all duration-400 ${
          scrolled ? 'h-[66px] sm:h-[72px]' : 'h-[76px] sm:h-[86px]'
        }`}
      >
        {/* Dual Official Logos: DIWALI SKYZ | ADVAITYA PROJECTS */}
        <Link
          href="/"
          onClick={() => setMobileMenuOpen(false)}
          className="-ml-0.5 lg:-ml-2 flex items-center gap-2 min-[375px]:gap-2.5 sm:gap-3.5 shrink-0 cursor-pointer text-left relative z-20 py-1"
          aria-label="DIWALI SKYZ by Advaitya Projects home"
        >
          <BrandLogo
            variant={scrolled && !mobileMenuOpen ? 'default' : 'light'}
            className={scrolled ? 'h-9 min-[375px]:h-10 sm:h-11' : 'h-10 min-[375px]:h-11 sm:h-[50px]'}
          />
          <span
            className={`w-px shrink-0 transition-colors ${
              scrolled ? 'h-6 min-[375px]:h-7 sm:h-8' : 'h-7 min-[375px]:h-8 sm:h-9'
            } ${scrolled && !mobileMenuOpen ? 'bg-[#22233b]/25' : 'bg-white/35'}`}
            aria-hidden="true"
          />
          <AdvaityaLogo
            variant={scrolled && !mobileMenuOpen ? 'default' : 'light'}
            className={
              scrolled
                ? 'h-[14px] min-[375px]:h-4 sm:h-[19px]'
                : 'h-[16px] min-[375px]:h-[19px] sm:h-[22px]'
            }
          />
        </Link>

        {/* Desktop Multi-Page Navigation */}
        <nav className="hidden lg:flex items-center gap-4 xl:gap-6 text-[13px] font-medium tracking-[0.04em]" aria-label="Main">
          {NAV_ITEMS.map((item) => {
            const active = isRouteActive(item.path);
            return (
              <Link
                key={item.id}
                href={item.path}
                className={`relative py-1.5 cursor-pointer transition-opacity whitespace-nowrap ${
                  active ? 'opacity-100 font-semibold' : 'opacity-85 hover:opacity-100'
                }`}
              >
                <span>{item.name}</span>
                <span
                  className={`absolute left-0 bottom-0 h-[1.5px] w-full bg-[#c49a52] transition-transform duration-300 ${
                    active ? 'scale-x-100 origin-left' : 'scale-x-0 origin-right'
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Right Actions: Phone + Book Site Visit Pill + Mobile Hamburger */}
        <div className="flex items-center gap-3.5 shrink-0">
          <a
            href={PROJECT_INFO.contact.phoneHref}
            className="hidden xl:flex items-center gap-2 text-[13px] font-semibold whitespace-nowrap hover:text-[#c49a52] transition-colors"
            aria-label={`Call ${PROJECT_INFO.contact.phoneDisplay}`}
          >
            <Phone className="w-4 h-4 stroke-[1.6]" />
            <span>{PROJECT_INFO.contact.phoneDisplay}</span>
          </a>

          <Link
            href="/contact"
            className="hidden sm:inline-flex items-center justify-center gap-2.5 px-5 py-2.5 rounded-full border border-[#c49a52] bg-[#22233b] hover:bg-[#c49a52] hover:border-[#c49a52] text-white text-[12px] font-semibold tracking-[0.06em] transition-all hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shadow-sm"
          >
            Book Site Visit
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="lg:hidden w-11 h-11 grid place-items-center bg-transparent border-0 cursor-pointer relative z-20"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            <div className="space-y-[5px]">
              <span
                className={`block w-[22px] h-[1.5px] bg-current transition-transform duration-300 ${
                  mobileMenuOpen ? 'translate-y-[6.5px] rotate-45' : ''
                }`}
              />
              <span
                className={`block w-[22px] h-[1.5px] bg-current transition-opacity duration-300 ${
                  mobileMenuOpen ? 'opacity-0' : ''
                }`}
              />
              <span
                className={`block w-[22px] h-[1.5px] bg-current transition-transform duration-300 ${
                  mobileMenuOpen ? '-translate-y-[6.5px] -rotate-45' : ''
                }`}
              />
            </div>
          </button>
        </div>
      </div>

      {/* Fullscreen Midnight Navy Mobile Drawer (scroll-safe in portrait & landscape) */}
      <div
        className={`lg:hidden fixed inset-0 h-[100dvh] bg-[#16182c] text-white overflow-y-auto overscroll-contain transition-all duration-300 z-10 ${
          mobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
        }`}
      >
        <div className="min-h-full flex flex-col justify-center items-center gap-1 px-6 pt-24 pb-[calc(32px+env(safe-area-inset-bottom))]">
          {NAV_ITEMS.map((item) => {
            const active = isRouteActive(item.path);
            return (
              <Link
                key={item.id}
                href={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`font-serif text-[26px] sm:text-[32px] font-medium min-h-[44px] px-4 inline-flex items-center justify-center transition-colors cursor-pointer ${
                  active ? 'text-[#e3c383]' : 'text-white hover:text-[#e3c383]'
                }`}
              >
                {item.name}
              </Link>
            );
          })}

          <div className="pt-5 flex flex-col items-center gap-3">
            <a
              href={PROJECT_INFO.contact.phoneHref}
              className="min-h-[44px] inline-flex items-center text-sm font-semibold text-[#e3c383] tracking-wider"
            >
              {PROJECT_INFO.contact.phoneDisplay}
            </a>
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="min-h-[48px] inline-flex items-center justify-center px-8 py-3 rounded-full bg-[#c49a52] hover:bg-[#9e7839] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
            >
              Book Site Visit
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
