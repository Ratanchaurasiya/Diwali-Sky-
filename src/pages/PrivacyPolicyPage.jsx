import React, { useState } from 'react';
import { ArrowLeft, Mail, Phone } from 'lucide-react';
import TypewriterTitle from '../components/TypewriterTitle';
import { PROJECT_INFO } from '../data/diwaliSkyzData';

const SECTIONS = [
  { id: 'non-disclosure', title: '1. Third Party Non-Disclosure' },
  { id: 'data-protection', title: '2. Data Protection & Consent' },
  { id: 'optional-info', title: '3. Optional Information Choice' },
  { id: 'communication', title: '4. Site Visit Communications' },
  { id: 'compliance', title: '5. Regulatory & RERA Compliance' },
];

export default function PrivacyPolicyPage({ onNavigate }) {
  const [activeSection, setActiveSection] = useState('non-disclosure');

  return (
    <div className="pt-28 sm:pt-36 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      <div className="flex items-center justify-between border-b border-[#d8deeb] pb-4">
        <a
          href="/"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
              e.preventDefault();
              onNavigate('/');
            }
          }}
          className="inline-flex items-center gap-2 text-xs font-sans font-semibold uppercase tracking-[0.18em] text-[#c49a52] hover:text-[#181a2f] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to DIWALI SKYZ</span>
        </a>

        <span className="text-[11px] font-sans text-[#646b86] uppercase tracking-wider hidden sm:inline">
          DIWALI SKYZ • Privacy Framework
        </span>
      </div>

      <div className="bg-white border border-[#d8deeb] rounded-2xl p-8 sm:p-12 shadow-sm">
        <div className="max-w-3xl space-y-3">
          <TypewriterTitle
            as="h1"
            className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#181a2f] tracking-tight block"
          >
            Privacy Policy
          </TypewriterTitle>
          <p className="text-sm sm:text-base text-[#4b516b] font-light leading-relaxed">
            DIWALI SKYZ is committed to safeguarding your personal contact details and upholding strict confidentiality across all site visit bookings, brochure downloads, and homebuyer inquiries.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
          <div className="bg-white border border-[#d8deeb] rounded-2xl p-6 space-y-4 shadow-sm">
            <span className="text-[10px] font-sans font-bold uppercase tracking-[0.22em] text-[#c49a52] block border-b border-[#d8deeb] pb-2">
              DOCUMENT SECTIONS
            </span>
            <nav className="space-y-1.5">
              {SECTIONS.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  onClick={() => setActiveSection(sec.id)}
                  className={`block px-3 py-2 rounded-lg text-xs font-sans transition-colors cursor-pointer ${
                    activeSection === sec.id
                      ? 'bg-[#f3f5fa] border-l-2 border-[#22233b] text-[#181a2f] font-semibold'
                      : 'text-[#4b516b] hover:text-[#181a2f] hover:bg-[#f3f5fa]'
                  }`}
                >
                  {sec.title}
                </a>
              ))}
            </nav>
          </div>

          <div className="bg-white border border-[#d8deeb] rounded-2xl p-6 space-y-3 shadow-sm">
            <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#646b86] block">
              Project Contact Desk
            </span>
            <p className="text-xs text-[#4b516b] leading-relaxed">
              For questions regarding your personal data or to update a site visit inquiry, contact the DIWALI SKYZ desk:
            </p>
            <div className="space-y-2 pt-1 text-xs">
              <a href={PROJECT_INFO.contact.emailHref} className="flex items-center gap-2 text-[#181a2f] hover:text-[#c49a52] transition-colors truncate">
                <Mail className="w-3.5 h-3.5 text-[#c49a52] shrink-0" />
                <span className="truncate">{PROJECT_INFO.contact.email}</span>
              </a>
              <a href={PROJECT_INFO.contact.phoneHref} className="flex items-center gap-2 text-[#181a2f] hover:text-[#c49a52] transition-colors">
                <Phone className="w-3.5 h-3.5 text-[#c49a52] shrink-0" />
                <span>{PROJECT_INFO.contact.phoneDisplay}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 bg-white border border-[#d8deeb] rounded-2xl p-8 sm:p-12 shadow-sm space-y-10 text-xs sm:text-sm text-[#393d58] leading-relaxed font-light">
          <div className="p-4 bg-[#f3f5fa] border border-[#d8deeb] rounded-xl text-xs text-[#4b516b] font-sans">
            <strong className="text-[#181a2f] font-semibold">Scope:</strong> This Privacy Policy governs information submitted on the official DIWALI SKYZ project website for Vaishnodevi Circle, Ahmedabad.
          </div>

          <section id="non-disclosure" className="space-y-3 pt-2">
            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#181a2f]">
              1. Third Party Non-Disclosure
            </h2>
            <p>
              Information submitted by prospective homebuyers to DIWALI SKYZ (such as full name, mobile number, email address, and preferred visit date) is used solely to coordinate your site visit and share requested project documentation. It is never sold, rented, or distributed to unrelated third parties.
            </p>
          </section>

          <section id="data-protection" className="space-y-3 pt-6 border-t border-[#d8deeb]">
            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#181a2f]">
              2. Data Protection &amp; Consent
            </h2>
            <p>
              Appropriate technical and administrative safeguards protect site visit enquiry records. DIWALI SKYZ never requests sensitive banking passwords, PINs, or CVV numbers via telephone, email, or WhatsApp.
            </p>
          </section>

          <section id="optional-info" className="space-y-3 pt-6 border-t border-[#d8deeb]">
            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#181a2f]">
              3. Optional Information Choice
            </h2>
            <p>
              Visitors may freely browse project details, floor plans, videos, and download the official brochure without mandatory registration. Optional fields in the site visit form may be left blank if preferred.
            </p>
          </section>

          <section id="communication" className="space-y-3 pt-6 border-t border-[#d8deeb]">
            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#181a2f]">
              4. Site Visit Communications
            </h2>
            <p>
              By submitting a site visit reservation, you authorize the DIWALI SKYZ project team to contact you via phone call, WhatsApp, SMS, or email to confirm your visit slot and share directions to Vaishnodevi Circle, Ahmedabad.
            </p>
          </section>

          <section id="compliance" className="space-y-3 pt-6 border-t border-[#d8deeb]">
            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#181a2f]">
              5. Regulatory &amp; RERA Compliance
            </h2>
            <p>
              DIWALI SKYZ operates in compliance with applicable Indian regulations and Gujarat RERA guidelines (Registration No. {PROJECT_INFO.reraNumber}).
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
