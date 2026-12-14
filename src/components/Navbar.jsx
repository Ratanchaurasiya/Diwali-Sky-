import React, { useState, useEffect } from 'react';
import { Phone } from 'lucide-react';
import BrandLogo from './BrandLogo';
import AdvaityaLogo from './AdvaityaLogo';
import { PROJECT_INFO } from '../data/diwaliSkyzData';

const NAV_ITEMS = [
  { id: 'hero', name: 'Overview', path: '/', hash: '#hero' },
  { id: 'highlights', name: 'Highlights', path: '/', hash: '#highlights' },
  { id: 'videos', name: 'Videos', path: '/', hash: '#videos' },
  { id: 'floor-plans', name: 'Floor Plans', path: '/', hash: '#floor-plans' },
  { id: 'location', name: 'Location', path: '/', hash: '#location' },
  { id: 'gallery', name: 'Gallery', path: '/gallery' },
  { id: 'site-visit', name: 'Contact', path: '/', hash: '#site-visit' },
];

export default function Navbar({ currentPath, onNavigate }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('hero');
  const [scrolled, setScrolled] = useState(currentPath !== '/');

  useEffect(() => {
    const onScroll = () => {
      if (currentPath !== '/') {
        setScrolled(true);
        if (currentPath === '/gallery') setActiveId('gallery');
        else if (currentPath === '/floor-plans') setActiveId('floor-plans');
        else if (currentPath === '/contact') setActiveId('site-visit');
        else setActiveId('hero');
        return;
      }
      setScrolled(window.scrollY > 40);

      let current = 'hero';
      for (const item of NAV_ITEMS) {
        if (!item.hash) continue;
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.35) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [currentPath]);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const handleNavClick = (item, e) => {
    if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) {
      return;
    }
    e?.preventDefault();
    setMobileMenuOpen(false);
    setActiveId(item.id);

    if (!item.hash) {
      onNavigate(item.path);
      return;
    }

    onNavigate(`${item.path}${item.hash}`);
  };

  const handleBookVisit = () => {
    setMobileMenuOpen(false);
    if (currentPath === '/') {
      onNavigate('/#site-visit');
      return;
    }
    onNavigate('/contact');
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[100] transition-all duration-400 ${
        mobileMenuOpen
          ? 'text-white bg-transparent shadow-none'
          : scrolled
            ? 'bg-[#fafbfe]/94 backdrop-blur-md shadow-[0_1px_0_#d8deeb] text-[#181a2f]'
            : 'text-white bg-transparent'
      }`}
    >
      <div
        className={`w-[min(1260px,calc(100%-24px))] sm:w-[min(1260px,calc(100%-40px))] mx-auto flex items-center justify-between gap-4 xl:gap-6 transition-all duration-400 ${
          scrolled ? 'h-[72px]' : 'h-[86px]'
        }`}
      >
        {/* Dual Official Logos: DIWALI SKYZ (shifted slightly left) | ADVAITYA PROJECTS */}
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            setActiveId('hero');
            onNavigate('/');
          }}
          className="-ml-1 lg:-ml-2 flex items-center gap-2.5 sm:gap-3.5 shrink-0 cursor-pointer text-left relative z-20 py-1"
          aria-label="DIWALI SKYZ by Advaitya Projects home"
        >
          <BrandLogo
            variant={scrolled && !mobileMenuOpen ? 'default' : 'light'}
            className={scrolled ? 'h-[34px] sm:h-[37px]' : 'h-[37px] sm:h-[42px]'}
          />
          <span
            className={`w-px shrink-0 transition-colors ${
              scrolled ? 'h-6 sm:h-[27px]' : 'h-[27px] sm:h-[31px]'
            } ${scrolled && !mobileMenuOpen ? 'bg-[#22233b]/25' : 'bg-white/35'}`}
            aria-hidden="true"
          />
          <AdvaityaLogo
            variant={scrolled && !mobileMenuOpen ? 'default' : 'light'}
            className={scrolled ? 'h-5 sm:h-6' : 'h-6 sm:h-[27px]'}
          />
        </button>

        {/* Reference Center Underline Nav */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-7 text-[13px] font-medium tracking-[0.04em]" aria-label="Main">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            const href = item.hash ? `${item.path}${item.hash}` : item.path;
            return (
              <a
                key={item.id}
                href={href}
                onClick={(e) => handleNavClick(item, e)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1.5 cursor-pointer transition-opacity whitespace-nowrap ${
                  isActive ? 'opacity-100' : 'opacity-85 hover:opacity-100'
                }`}
              >
                <span>{item.name}</span>
                <span
                  className={`absolute left-0 bottom-0 h-[1.5px] w-full bg-[#c49a52] transition-transform duration-300 ${
                    isActive ? 'scale-x-100 origin-left' : 'scale-x-0 origin-right'
                  }`}
                />
              </a>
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

          <button
            type="button"
            onClick={handleBookVisit}
            className="hidden sm:inline-flex items-center justify-center gap-2.5 px-5 py-2.5 rounded-full border border-[#c49a52] bg-[#22233b] hover:bg-[#c49a52] hover:border-[#c49a52] text-white text-[12px] font-semibold tracking-[0.06em] transition-all hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shadow-sm"
          >
            Book Site Visit
          </button>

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

      {/* Fullscreen Brochure Navy Mobile Drawer */}
      <div
        className={`lg:hidden fixed inset-0 bg-[#16182c] text-white flex flex-col justify-center items-center gap-2 transition-all duration-300 z-[-1] ${
          mobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
        }`}
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeId === item.id;
          const href = item.hash ? `${item.path}${item.hash}` : item.path;
          return (
            <a
              key={item.id}
              href={href}
              onClick={(e) => handleNavClick(item, e)}
              aria-current={isActive ? 'page' : undefined}
              className={`font-serif text-[32px] font-medium py-1.5 transition-colors cursor-pointer ${
                isActive ? 'text-[#e3c383]' : 'text-white hover:text-[#e3c383]'
              }`}
            >
              {item.name}
            </a>
          );
        })}

        <div className="pt-6 flex flex-col items-center gap-3">
          <a
            href={PROJECT_INFO.contact.phoneHref}
            className="text-sm font-semibold text-[#e3c383] tracking-wider"
          >
            {PROJECT_INFO.contact.phoneDisplay}
          </a>
          <button
            type="button"
            onClick={handleBookVisit}
            className="px-7 py-3 rounded-full bg-[#c49a52] hover:bg-[#9e7839] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
          >
            Book Site Visit
          </button>
        </div>
      </div>
    </header>
  );
}
