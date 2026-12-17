'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, ArrowRight } from 'lucide-react';
import TypewriterTitle from '@/components/common/TypewriterTitle';
import { MotionItem } from '@/components/common/MotionPrimitives';
import { DIWALI_SKYZ_FAQS, PROJECT_INFO } from '@/lib/diwaliSkyzData';

const FaqAccordion = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const toggleFaq = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-20 sm:py-24 relative bg-[#f3f5fa] border-t border-[#d8deeb]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        {/* Left Sticky Intro */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
          <span className="editorial-eyebrow text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#c49a52]">
            FREQUENTLY ASKED QUESTIONS
          </span>
          <TypewriterTitle
            as="h2"
            className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#181a2f] tracking-tight block leading-[1.08]"
          >
            Good To Know <span className="italic text-[#c49a52]">Before You Visit</span>
          </TypewriterTitle>
          <p className="text-[#4b516b] text-sm sm:text-base font-light leading-relaxed max-w-md">
            Clear answers regarding DIWALI SKYZ configurations, pure residential status, RERA registration, and site visit scheduling. Can&apos;t find what you need? Our team is a message away.
          </p>
          <div className="pt-1">
            <a
              href={PROJECT_INFO.contact.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#22233b] hover:bg-[#c49a52] text-white text-xs font-semibold uppercase tracking-[0.18em] transition-all hover:-translate-y-0.5 shadow-sm"
            >
              <span>Ask on WhatsApp</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Right Editorial Hairline Accordion with Motion */}
        <div className="lg:col-span-7 border-t border-[#d8deeb]">
          {DIWALI_SKYZ_FAQS.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <MotionItem
                key={index}
                delay={index * 0.04}
                className="border-b border-[#d8deeb] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(index)}
                  className="w-full flex items-center justify-between py-6 text-left group focus:outline-none cursor-pointer gap-4"
                  aria-expanded={isOpen}
                >
                  <span className="text-lg sm:text-xl font-serif font-semibold text-[#181a2f] group-hover:text-[#c49a52] transition-colors">
                    {faq.question}
                  </span>
                  <span
                    className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 transition-all duration-300 ${
                      isOpen
                        ? 'bg-[#22233b] border-[#22233b] text-[#e3c383]'
                        : 'bg-white border-[#d8deeb] text-[#181a2f] group-hover:border-[#c49a52]'
                    }`}
                  >
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pb-6 pr-8 text-xs sm:text-sm text-[#4b516b] font-light leading-relaxed">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </MotionItem>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FaqAccordion;
