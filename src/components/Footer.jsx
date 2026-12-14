import React from 'react';
import { ArrowUpRight, ArrowUp, ShieldCheck, MessageCircle, Download } from 'lucide-react';
import BrandLogo from './BrandLogo';
import AdvaityaLogo from './AdvaityaLogo';
import { PROJECT_INFO } from '../data/diwaliSkyzData';

export default function Footer({ onNavigate, onOpenBrochure }) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const footerSellingProposition = PROJECT_INFO.sellingProposition.replaceAll(
    'Vaishnodevi Circle',
    'Vaishnodevi Ni Lagdi'
  );
  const footerAddress = PROJECT_INFO.address.replaceAll(
    'Vaishnodevi Circle',
    'Vaishnodevi Ni Lagdi'
  );

  return (
    <footer className="relative bg-[#141628] text-[#cdd3e4] pt-[90px] pb-[110px] lg:pb-[30px] overflow-hidden border-t border-[#2c2f4d]">
      <div className="w-[min(1200px,calc(100%-32px))] sm:w-[min(1200px,calc(100%-48px))] mx-auto relative z-10">
        {/* Brochure Navy Footer CTA Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-[30px] pb-[60px] border-b border-[#2c2f4d]">
          <h2 className="font-serif font-semibold text-[#D4AF37] text-[clamp(40px,6vw,80px)] leading-[1.06] m-0">
            <span className="inline-block pr-2 bg-gradient-to-r from-[#fbe79e] via-[#d4af37] to-[#b8860b] bg-clip-text text-transparent drop-shadow-[0_2px_14px_rgba(212,175,55,0.25)]">
              Diwali Skyz
            </span>
            <br />
            <em className="inline-block pr-2 italic font-medium bg-gradient-to-r from-[#fbe79e] via-[#d4af37] to-[#b8860b] bg-clip-text text-transparent drop-shadow-[0_2px_14px_rgba(212,175,55,0.25)]">
              Vaishnodevi Ni Lagdi.
            </em>
          </h2>
          <button
            type="button"
            onClick={() => {
              if (window.location.pathname === '/') onNavigate('/#site-visit');
              else onNavigate('/contact');
            }}
            className="inline-flex items-center justify-center gap-2.5 px-[26px] py-[15px] rounded-full border border-[#c49a52] bg-[#c49a52] hover:bg-[#9e7839] hover:border-[#9e7839] text-white text-[13px] font-semibold tracking-[0.06em] transition-all hover:-translate-y-0.5 cursor-pointer self-start md:self-auto group"
          >
            <span>Book Site Visit</span>
            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        </div>

        {/* 3-Column Footer Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr] gap-10 lg:gap-[50px] pt-14">
          {/* Dual Brand Column */}
          <div className="sm:col-span-2 lg:col-span-1 space-y-5">
            <button
              type="button"
              onClick={() => {
                onNavigate('/');
                scrollToTop();
              }}
              className="inline-flex items-center gap-4 text-left cursor-pointer"
              aria-label="DIWALI SKYZ by Advaitya Projects home"
            >
              <BrandLogo variant="light" className="h-12 sm:h-[54px]" />
              <span className="w-px h-[34px] sm:h-[41px] bg-white/30 shrink-0" aria-hidden="true" />
              <AdvaityaLogo variant="light" className="h-[27px] sm:h-[34px]" />
            </button>

            <p className="text-[14px] text-[#a7aec4] max-w-[340px] leading-relaxed">
              {footerSellingProposition}
            </p>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#22233b] border border-[#343759] text-[#e3c383] text-[11px] font-sans uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5 text-[#c49a52] shrink-0" />
              <span className="break-all sm:break-normal">RERA: {PROJECT_INFO.reraNumber}</span>
            </div>
          </div>

          {/* Navigation Column */}
          <div>
            <h4 className="font-sans text-[12px] font-semibold tracking-[0.2em] uppercase text-[#e3c383] mb-[18px]">
              Project Sections
            </h4>
            <div className="grid gap-2.5 text-[14px] text-[#a7aec4]">
              {[
                { label: 'Overview', path: '/', hash: '#hero' },
                { label: 'About DIWALI SKYZ', path: '/about' },
                { label: 'Highlights', path: '/', hash: '#highlights' },
                { label: 'Project Video', path: '/', hash: '#videos' },
                { label: 'Floor Plans', path: '/floor-plans' },
                { label: '360° Tour', path: '/', hash: '#virtual-tour' },
                { label: 'Location', path: '/', hash: '#location' },
                { label: 'Project Gallery', path: '/gallery' },
                { label: 'Book Site Visit', path: '/contact' },
              ].map((link) => {
                const href = link.hash ? `${link.path}${link.hash}` : link.path;
                return (
                  <a
                    key={link.label}
                    href={href}
                    onClick={(e) => {
                      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                        e.preventDefault();
                        onNavigate(href);
                      }
                    }}
                    className="text-left hover:text-[#e3c383] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </a>
                );
              })}
            </div>
          </div>

          {/* Address & Contact Column */}
          <div className="space-y-4">
            <h4 className="font-sans text-[12px] font-semibold tracking-[0.2em] uppercase text-[#e3c383] mb-[18px]">
              Site Address &amp; Contact
            </h4>
            <div className="grid gap-2.5 text-[14px] text-[#a7aec4]">
              <p className="m-0 leading-relaxed">{footerAddress}</p>
              <a href={PROJECT_INFO.contact.phoneHref} className="hover:text-[#e3c383] transition-colors font-medium text-white">
                {PROJECT_INFO.contact.phoneDisplay}
              </a>
              <a href={PROJECT_INFO.contact.emailHref} className="hover:text-[#e3c383] transition-colors truncate">
                {PROJECT_INFO.contact.email}
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={PROJECT_INFO.contact.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#22233b] border border-[#343759] hover:border-[#c49a52] text-xs font-sans uppercase tracking-[0.14em] text-white hover:text-[#e3c383] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#c49a52]" />
                <span>WhatsApp ↗</span>
              </a>

              <button
                type="button"
                onClick={() => onOpenBrochure && onOpenBrochure()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#22233b] border border-[#343759] hover:border-[#c49a52] text-xs font-sans uppercase tracking-[0.14em] text-white hover:text-[#e3c383] transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#c49a52]" />
                <span>Brochure PDF</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Legal */}
        <div className="border-t border-[#2c2f4d] mt-14 pt-6 text-[12px] text-[#838ba8] flex flex-wrap justify-between items-center gap-4">
          <span>© {new Date().getFullYear()} DIWALI SKYZ by Advaitya Projects — Vaishnodevi Ni Lagdi, Ahmedabad. All rights reserved.</span>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="/privacy-policy"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onNavigate('/privacy-policy');
                }
              }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Privacy Policy
            </a>
            <span>·</span>
            <a
              href="/terms-and-conditions"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onNavigate('/terms-and-conditions');
                }
              }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Terms &amp; Conditions
            </a>
            <span>·</span>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1 hover:text-[#e3c383] transition-colors cursor-pointer"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
