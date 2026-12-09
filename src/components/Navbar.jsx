import React, { useState, useEffect } from 'react';
import { Menu, X, Phone, ArrowRight } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { PROJECT_INFO } from '../data/diwaliSkyzData';

const NAV_ITEMS = [
  { id: 'hero', name: 'Home', path: '/', hash: '#hero' },
  { id: 'about', name: 'About', path: '/', hash: '#about' },
  { id: 'highlights', name: 'Highlights', path: '/', hash: '#highlights' },
  { id: 'videos', name: 'Videos', path: '/', hash: '#videos' },
  { id: 'gallery', name: 'Gallery', path: '/gallery', hash: '#gallery' },
  { id: 'floor-plans', name: 'Floor Plans', path: '/floor-plans', hash: '#floor-plans' },
  { id: 'location', name: 'Location', path: '/', hash: '#location' },
  { id: 'faq', name: 'FAQ', path: '/', hash: '#faq' },
];

export default function Navbar({ currentPath, onNavigate }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('hero');

  // Track active section while scrolling on the homepage
  useEffect(() => {
    if (currentPath !== '/') {
      if (currentPath === '/gallery') setActiveId('gallery');
      else if (currentPath === '/floor-plans') setActiveId('floor-plans');
      else if (currentPath === '/about') setActiveId('about');
      else setActiveId('');
      return;
    }

    const handleScroll = () => {
      const scrollY = window.scrollY + 140;
      let current = 'hero';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= scrollY) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentPath]);

  const handleNavClick = (item) => {
    setMobileMenuOpen(false);
    setActiveId(item.id);

    if (currentPath === '/' && item.hash) {
      const target = document.querySelector(item.hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }

    if (item.path !== currentPath) {
      onNavigate(item.path);
      if (item.path === '/' && item.hash) {
        setTimeout(() => {
          const target = document.querySelector(item.hash);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 250);
      }
    } else if (item.hash) {
      const target = document.querySelector(item.hash);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBookVisit = () => {
    setMobileMenuOpen(false);
    if (currentPath === '/') {
      const el = document.getElementById('site-visit');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    onNavigate('/contact');
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-b border-[#DEDAD2] shadow-[0_1px_12px_rgba(23,23,23,0.04)]">
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="h-[68px] sm:h-[74px] flex items-center justify-between gap-4">
          {/* Left: Official HD DIWALI SKYZ Logo */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setActiveId('hero');
              onNavigate('/');
            }}
            className="flex items-center shrink-0 cursor-pointer transition-opacity hover:opacity-85"
            aria-label="DIWALI SKYZ Home"
          >
            <BrandLogo className="h-11 sm:h-12" />
          </button>

          {/* Center: Rounded-Full Pill Navigation Bar */}
          <div className="hidden lg:flex items-center bg-[#F5F1E8] border border-[#E6E2D8] rounded-full p-1 gap-0.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`px-3.5 xl:px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#B69B65] text-white font-semibold shadow-sm'
                      : 'text-[#4B4842] hover:text-[#171717] hover:bg-white/75'
                  }`}
                >
                  {item.name}
                </button>
              );
            })}
          </div>

          {/* Right: Pill Action Buttons */}
          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={PROJECT_INFO.contact.phoneHref}
              className="hidden xl:inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#B69B65]/45 bg-[#FAF9F6] text-[#171717] text-xs font-semibold hover:border-[#B69B65] hover:text-[#B69B65] transition-colors whitespace-nowrap shrink-0"
              aria-label={`Call ${PROJECT_INFO.contact.phoneDisplay}`}
            >
              <Phone className="w-3.5 h-3.5 text-[#B69B65] shrink-0" />
              <span>{PROJECT_INFO.contact.phoneDisplay}</span>
            </a>

            <button
              type="button"
              onClick={handleBookVisit}
              className="hidden sm:inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#B69B65] hover:bg-[#A38854] text-white text-xs font-semibold transition-all cursor-pointer shadow-sm whitespace-nowrap shrink-0"
            >
              <span>Book Site Visit</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-full text-[#171717] hover:text-[#B69B65] transition-colors border border-[#DEDAD2] cursor-pointer"
              aria-label="Toggle Mobile Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden pb-5 pt-3 border-t border-[#DEDAD2] space-y-3 bg-white">
            <div className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item)}
                    className={`px-4 py-2.5 rounded-full text-left text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#B69B65] text-white font-semibold'
                        : 'bg-[#FAF9F6] text-[#4B4842] hover:text-[#171717] border border-[#DEDAD2]'
                    }`}
                  >
                    {item.name}
                  </button>
                );
              })}
            </div>

            <div className="pt-2 grid grid-cols-2 gap-2.5">
              <a
                href={PROJECT_INFO.contact.phoneHref}
                className="flex items-center justify-center gap-1.5 py-2.5 rounded-full border border-[#B69B65]/45 bg-[#FAF9F6] text-xs font-semibold text-[#171717] whitespace-nowrap"
              >
                <Phone className="w-3.5 h-3.5 text-[#B69B65]" />
                <span>+91 99984 09309</span>
              </a>
              <button
                type="button"
                onClick={handleBookVisit}
                className="flex items-center justify-center gap-1.5 py-2.5 rounded-full bg-[#B69B65] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <span>Book Site Visit</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
