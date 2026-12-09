import React from 'react';
import { Phone, Mail, MapPin, ArrowUp, ShieldCheck, MessageCircle, Download } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { PROJECT_INFO } from '../data/diwaliSkyzData';

export default function Footer({ onNavigate }) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative bg-[#141414] text-[#A39F97] border-t border-[#2E2E2E] pt-16 pb-24 lg:pb-12 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand Info Column */}
          <div className="md:col-span-5 space-y-4">
            <div className="space-y-3">
              <BrandLogo variant="light" className="h-20 sm:h-24" />
              <span className="block text-xs font-editorial italic text-[#E6D5B8] tracking-wider">
                {PROJECT_INFO.tagline}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-[#A39F97] font-light leading-relaxed max-w-md">
              {PROJECT_INFO.sellingProposition}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#1F1F1F] border border-[#2E2E2E] text-[#B69B65] text-[11px] font-sans uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5 text-[#B69B65]" />
                <span>RERA: {PROJECT_INFO.reraNumber}</span>
              </div>
            </div>
          </div>

          {/* Navigation Links Column */}
          <div className="md:col-span-3 space-y-4">
            <h4 className="text-xs font-sans uppercase tracking-[0.25em] text-[#B69B65] font-semibold">
              PROJECT SECTIONS
            </h4>
            <ul className="space-y-2.5 text-xs font-medium uppercase tracking-[0.18em]">
              <li>
                <button onClick={() => onNavigate('/')} className="hover:text-[#F5F1E8] transition-colors cursor-pointer">
                  Home
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/about')} className="hover:text-[#F5F1E8] transition-colors cursor-pointer">
                  About DIWALI SKYZ
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/floor-plans')} className="hover:text-[#F5F1E8] transition-colors cursor-pointer">
                  Floor Plans
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/gallery')} className="hover:text-[#F5F1E8] transition-colors cursor-pointer">
                  Project Gallery
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/contact')} className="hover:text-[#F5F1E8] transition-colors cursor-pointer">
                  Book Site Visit
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/privacy-policy')} className="hover:text-[#F5F1E8] transition-colors cursor-pointer">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('/terms-and-conditions')} className="hover:text-[#F5F1E8] transition-colors cursor-pointer">
                  Terms & Conditions
                </button>
              </li>
            </ul>
          </div>

          {/* Site Contact Column */}
          <div className="md:col-span-4 space-y-4">
            <h4 className="text-xs font-sans uppercase tracking-[0.25em] text-[#B69B65] font-semibold">
              SITE ADDRESS & CONTACT
            </h4>

            <div className="space-y-3 text-xs leading-relaxed">
              <div className="flex items-start gap-3 text-[#A39F97]">
                <MapPin className="w-4 h-4 text-[#B69B65] shrink-0 mt-0.5" />
                <span>{PROJECT_INFO.address}</span>
              </div>

              <div className="flex items-center gap-3 text-[#A39F97]">
                <Phone className="w-4 h-4 text-[#B69B65] shrink-0" />
                <a href={PROJECT_INFO.contact.phoneHref} className="hover:text-[#F5F1E8] transition-colors font-semibold">
                  {PROJECT_INFO.contact.phoneDisplay}
                </a>
              </div>

              <div className="flex items-center gap-3 text-[#A39F97]">
                <Mail className="w-4 h-4 text-[#B69B65] shrink-0" />
                <a href={PROJECT_INFO.contact.emailHref} className="hover:text-[#F5F1E8] transition-colors truncate">
                  {PROJECT_INFO.contact.email}
                </a>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <a
                href={PROJECT_INFO.contact.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#1F1F1F] border border-[#2E2E2E] hover:border-[#B69B65] text-xs font-sans uppercase tracking-[0.14em] text-[#F5F1E8] hover:text-[#B69B65] transition-all"
              >
                <MessageCircle className="w-4 h-4 text-[#B69B65]" />
                <span>WhatsApp</span>
                <span className="text-[#B69B65]">↗</span>
              </a>

              <a
                href={PROJECT_INFO.media.brochureLocalPdf}
                download="DIWALI-SKYZ-Official-Brochure.pdf"
                className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#1F1F1F] border border-[#2E2E2E] hover:border-[#B69B65] text-xs font-sans uppercase tracking-[0.14em] text-[#F5F1E8] hover:text-[#B69B65] transition-all"
              >
                <Download className="w-4 h-4 text-[#B69B65]" />
                <span>Brochure PDF</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Back to Top Bar */}
        <div className="pt-8 border-t border-[#2E2E2E] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#77736C]">
          <p>© {new Date().getFullYear()} DIWALI SKYZ — Vaishnodevi Circle, Ahmedabad. All rights reserved.</p>

          <button
            type="button"
            onClick={scrollToTop}
            className="flex items-center gap-2 text-[#A39F97] hover:text-[#B69B65] transition-colors cursor-pointer uppercase tracking-wider"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
