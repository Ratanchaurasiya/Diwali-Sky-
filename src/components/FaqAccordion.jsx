import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import TypewriterTitle from './TypewriterTitle';
import { DIWALI_SKYZ_FAQS } from '../data/diwaliSkyzData';

const FaqAccordion = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-24 relative bg-[#FAF9F6] border-t border-[#DEDAD2]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-14">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#B69B65] block">
            PROJECT INFORMATION
          </span>
          <TypewriterTitle
            as="h2"
            className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#171717] tracking-tight block"
          >
            Frequently Asked <span className="text-[#B69B65]">Questions</span>
          </TypewriterTitle>
          <div className="w-12 h-px bg-[#B69B65] mx-auto" />
          <p className="text-[#5C5852] text-sm sm:text-base font-light leading-relaxed">
            Clear answers regarding DIWALI SKYZ configurations, pure residential status, RERA registration, and site visit scheduling.
          </p>
        </div>

        <div className="space-y-3.5">
          {DIWALI_SKYZ_FAQS.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className="bg-white border border-[#DEDAD2] overflow-hidden transition-colors hover:border-[#B69B65]/60"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(index)}
                  className="w-full flex items-center justify-between p-6 text-left hover:bg-[#FAF9F6] transition-colors focus:outline-none cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span className="text-base sm:text-lg font-serif font-bold text-[#171717] pr-4">
                    {faq.question}
                  </span>
                  <div
                    className={`w-7 h-7 bg-[#FAF9F6] border border-[#DEDAD2] flex items-center justify-center shrink-0 transform transition-transform duration-300 ${
                      isOpen ? 'rotate-180 bg-[#B69B65] text-white border-[#B69B65]' : 'text-[#B69B65]'
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 pt-3 text-xs sm:text-sm text-[#5C5852] font-light leading-relaxed border-t border-[#DEDAD2] animate-fadeIn">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FaqAccordion;
