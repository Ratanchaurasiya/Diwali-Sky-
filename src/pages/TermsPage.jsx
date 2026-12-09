import React, { useState } from 'react';
import { ArrowLeft, Mail, Phone } from 'lucide-react';
import TypewriterTitle from '../components/TypewriterTitle';
import { PROJECT_INFO } from '../data/diwaliSkyzData';

const TERMS_SECTIONS = [
  { id: 'general-use', title: '1. General Terms of Use' },
  { id: 'brochure-disclaimer', title: '2. Brochure & Visuals Disclaimer' },
  { id: 'due-diligence', title: '3. Site Inspection & Verification' },
  { id: 'intellectual-property', title: '4. Project Assets & Media' },
  { id: 'jurisdiction', title: '5. Governing Law & Jurisdiction' },
];

export default function TermsPage({ onNavigate }) {
  const [activeSection, setActiveSection] = useState('general-use');

  return (
    <div className="pt-28 sm:pt-36 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      <div className="flex items-center justify-between border-b border-[#DEDAD2] pb-4">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-2 text-xs font-sans font-semibold uppercase tracking-[0.18em] text-[#B69B65] hover:text-[#171717] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to DIWALI SKYZ</span>
        </button>

        <span className="text-[11px] font-sans text-[#77736C] uppercase tracking-wider hidden sm:inline">
          DIWALI SKYZ • Terms of Use
        </span>
      </div>

      <div className="bg-[#FAF9F6] border border-[#DEDAD2] p-8 sm:p-12">
        <div className="max-w-3xl space-y-3">
          <TypewriterTitle
            as="h1"
            className="text-3xl sm:text-4xl lg:text-5xl font-cinzel font-bold text-[#171717] tracking-tight block"
          >
            Terms & Conditions
          </TypewriterTitle>
          <p className="text-sm sm:text-base text-[#5C5852] font-light leading-relaxed">
            Please review these terms before using the DIWALI SKYZ project website, viewing architectural floor plans, downloading the brochure, or scheduling a site visit.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
          <div className="bg-white border border-[#DEDAD2] p-6 space-y-4 shadow-sm">
            <span className="text-[10px] font-sans font-bold uppercase tracking-[0.22em] text-[#B69B65] block border-b border-[#DEDAD2] pb-2">
              TERMS SECTIONS
            </span>
            <nav className="space-y-1.5">
              {TERMS_SECTIONS.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  onClick={() => setActiveSection(sec.id)}
                  className={`block px-3 py-2 text-xs font-sans transition-colors cursor-pointer ${
                    activeSection === sec.id
                      ? 'bg-[#FAF9F6] border-l-2 border-[#B69B65] text-[#171717] font-semibold'
                      : 'text-[#5C5852] hover:text-[#171717] hover:bg-[#FAF9F6]'
                  }`}
                >
                  {sec.title}
                </a>
              ))}
            </nav>
          </div>

          <div className="bg-[#FAF9F6] border border-[#DEDAD2] p-6 space-y-3">
            <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#77736C] block">
              DIWALI SKYZ Project Desk
            </span>
            <div className="space-y-2 pt-1 text-xs">
              <a href={PROJECT_INFO.contact.emailHref} className="flex items-center gap-2 text-[#171717] hover:text-[#B69B65] transition-colors truncate">
                <Mail className="w-3.5 h-3.5 text-[#B69B65]" />
                <span className="truncate">{PROJECT_INFO.contact.email}</span>
              </a>
              <a href={PROJECT_INFO.contact.phoneHref} className="flex items-center gap-2 text-[#171717] hover:text-[#B69B65] transition-colors">
                <Phone className="w-3.5 h-3.5 text-[#B69B65]" />
                <span>{PROJECT_INFO.contact.phoneDisplay}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 bg-white border border-[#DEDAD2] p-8 sm:p-12 shadow-sm space-y-10 text-xs sm:text-sm text-[#3D3A35] leading-relaxed font-light">
          <div className="p-4 bg-[#FAF9F6] border border-[#DEDAD2] text-xs text-[#5C5852] font-sans space-y-1">
            <p>
              By accessing this website, you agree to comply with these Terms & Conditions governing the digital presentation of DIWALI SKYZ, Vaishnodevi Circle, Ahmedabad.
            </p>
          </div>

          <section id="general-use" className="space-y-3 pt-2">
            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#171717]">
              1. General Terms of Use
            </h2>
            <p>
              The information provided on this website is intended strictly for residential project orientation, sample house tour scheduling, and brochure reference for DIWALI SKYZ.
            </p>
          </section>

          <section id="brochure-disclaimer" className="space-y-3 pt-6 border-t border-[#DEDAD2]">
            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#171717]">
              2. Brochure & Visuals Disclaimer
            </h2>
            <p>
              As noted in the official DIWALI SKYZ brochure, dimensions and floor plans shown are approximate and indicative, and the brochure is for information and private circulation and does not constitute a legal offer document.
            </p>
          </section>

          <section id="due-diligence" className="space-y-3 pt-6 border-t border-[#DEDAD2]">
            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#171717]">
              3. Site Inspection & Verification
            </h2>
            <p>
              Prospective buyers are encouraged to visit the DIWALI SKYZ site beside Tragad Underpass, Off. S.P. Ring Road, Vaishnodevi Circle, Ahmedabad to inspect the ready apartments and verify RERA registration ({PROJECT_INFO.reraNumber}) directly.
            </p>
          </section>

          <section id="intellectual-property" className="space-y-3 pt-6 border-t border-[#DEDAD2]">
            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#171717]">
              4. Project Assets & Media
            </h2>
            <p>
              All architectural renders, floor plans, videos, and brochure materials published on this site belong exclusively to DIWALI SKYZ and may not be redistributed commercially without written authorization.
            </p>
          </section>

          <section id="jurisdiction" className="space-y-3 pt-6 border-t border-[#DEDAD2]">
            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#171717]">
              5. Governing Law & Jurisdiction
            </h2>
            <p>
              These terms are governed by the laws of India, with disputes subject to the competent courts in Ahmedabad / Gandhinagar jurisdiction, Gujarat.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
