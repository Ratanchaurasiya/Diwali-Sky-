'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  MessageCircle,
  AlertCircle,
  Calendar,
  ChevronDown,
  Loader2,
} from 'lucide-react';
import TypewriterTitle from '@/components/common/TypewriterTitle';
import { MotionCard, MotionItem } from '@/components/common/MotionPrimitives';
import { PROJECT_INFO } from '@/lib/diwaliSkyzData';
import { useLayoutActions } from '@/hooks/useLayoutActions';
import {
  LEAD_CONFIRMATION_MESSAGE,
  extractPhoneDigits,
  isValidLeadEmail,
  isValidLeadPhone,
  parseBudgetRange,
  submitLead,
} from '@/services/leadApi';

function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function createInitialFormData() {
  return {
    fullName: '',
    mobile: '',
    email: '',
    visitDate: '',
    unitPreference: '',
    budget: '',
    message: '',
  };
}

export default function SiteVisitSection({ onShowToast, headingAs = 'h2' }) {
  const layoutActions = useLayoutActions();
  const handleShowToast = onShowToast || layoutActions.onShowToast;

  const [todayIso, setTodayIso] = useState('');
  const [formData, setFormData] = useState(createInitialFormData);
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      setTodayIso(getTodayIso());
    });
    return () => cancelAnimationFrame(rafId);
  }, []);

  const validate = () => {
    const nextErrors = {};
    const nameTrimmed = formData.fullName.trim();
    if (nameTrimmed.length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }

    const phoneDigits = extractPhoneDigits(formData.mobile);
    if (!isValidLeadPhone(phoneDigits)) {
      nextErrors.mobile = 'Please enter a valid 10-digit contact number (10 to 15 digits).';
    }

    if (formData.email.trim() && !isValidLeadEmail(formData.email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (formData.visitDate && todayIso && formData.visitDate < todayIso) {
      nextErrors.visitDate = 'Site visit date cannot be in the past.';
    }

    setErrors(nextErrors);
    return { valid: Object.keys(nextErrors).length === 0, phoneDigits };
  };

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (submitError) {
      setSubmitError('');
    }
  };

  const buildWhatsAppUrl = (source = formData) => {
    const text = [
      'Hello DIWALI SKYZ Team,',
      'I would like to book a Site Visit.',
      source.fullName ? `Name: ${source.fullName.trim()}` : null,
      source.mobile ? `Contact: ${source.mobile.trim()}` : null,
      source.visitDate ? `Preferred Date: ${source.visitDate}` : null,
      source.unitPreference ? `Unit Preference: ${source.unitPreference}` : null,
      source.budget ? `Budget: ${source.budget}` : null,
      source.message ? `Message: ${source.message.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/${PROJECT_INFO.contact.whatsappNumber}?text=${encodeURIComponent(text)}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError('');

    const { valid, phoneDigits } = validate();
    if (!valid) {
      return;
    }

    setIsSubmitting(true);
    const trimmedName = formData.fullName.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedMessage = formData.message.trim();
    const { minBudget, maxBudget } = parseBudgetRange(formData.budget);

    const summary = {
      fullName: trimmedName,
      mobile: formData.mobile.trim(),
      email: trimmedEmail,
      visitDate: formData.visitDate,
      unitPreference: formData.unitPreference,
      budget: formData.budget,
      message: trimmedMessage,
    };

    try {
      await submitLead({
        fullName: trimmedName,
        phone: phoneDigits,
        email: trimmedEmail,
        minBudget,
        maxBudget,
        configuration: formData.unitPreference,
        visitDate: formData.visitDate,
        inquiryType: 'Site Visit Request',
        notes: trimmedMessage,
        sourcePage: typeof window !== 'undefined' ? window.location.pathname : '/',
      });

      setSubmittedRecord(summary);
      setFormData(createInitialFormData());
      setShowMoreDetails(false);
      handleShowToast?.(LEAD_CONFIRMATION_MESSAGE, 'success');
    } catch (err) {
      setSubmitError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to submit right now. Please try again in a moment or call us directly.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="site-visit" className="scroll-mt-20 py-20 sm:py-24 relative bg-[#191b30] text-[#f3f5fa] border-t border-[#2d3052]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Brochure Midnight Navy Official Contact Copy */}
          <MotionItem className="lg:col-span-5 space-y-6">
            <div className="space-y-4">
              <span className="editorial-eyebrow text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#e3c383]">
                BOOK YOUR VISIT
              </span>
              <TypewriterTitle
                as={headingAs === 'h1' ? 'h1' : 'h2'}
                className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-white tracking-tight block leading-[1.08]"
              >
                See DIWALI SKYZ <span className="italic text-[#e3c383] font-medium">in person.</span>
              </TypewriterTitle>
              <p className="text-[#c8cee0] text-sm sm:text-base font-light leading-relaxed max-w-md">
                Visit the ready 3 BHK sample residence at Vaishnodevi Circle and experience the 80 Ft. open central courtyard firsthand.
              </p>
            </div>

            <div className="space-y-3.5 pt-2">
              <div className="flex items-start gap-4 text-sm text-[#e6eaf6]">
                <div className="w-11 h-11 rounded-full border border-[#343759] bg-[#22233b] flex items-center justify-center shrink-0 text-[#e3c383]">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="pt-0.5">
                  <span className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#e3c383] block font-semibold">
                    Site Address
                  </span>
                  <p className="text-xs sm:text-sm text-[#d4daeb] font-light leading-relaxed mt-0.5">
                    {PROJECT_INFO.address}
                  </p>
                </div>
              </div>

              <a
                href={PROJECT_INFO.contact.phoneHref}
                className="flex items-center gap-4 text-sm text-[#e6eaf6] hover:text-[#e3c383] transition-colors group"
              >
                <div className="w-11 h-11 rounded-full border border-[#343759] bg-[#22233b] group-hover:border-[#c49a52] flex items-center justify-center shrink-0 text-[#e3c383] transition-colors">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#e3c383] block font-semibold">
                    Call / Booking Line
                  </span>
                  <span className="text-sm sm:text-base font-semibold text-white group-hover:text-[#e3c383]">
                    {PROJECT_INFO.contact.phoneDisplay}
                  </span>
                </div>
              </a>

              <a
                href={PROJECT_INFO.contact.emailHref}
                className="flex items-center gap-4 text-sm text-[#e6eaf6] hover:text-[#e3c383] transition-colors group"
              >
                <div className="w-11 h-11 rounded-full border border-[#343759] bg-[#22233b] group-hover:border-[#c49a52] flex items-center justify-center shrink-0 text-[#e3c383] transition-colors">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#e3c383] block font-semibold">
                    Official Email
                  </span>
                  <span className="text-sm font-medium text-white group-hover:text-[#e3c383] truncate block">
                    {PROJECT_INFO.contact.email}
                  </span>
                </div>
              </a>

              <div className="flex items-center gap-4 text-sm text-[#e6eaf6]">
                <div className="w-11 h-11 rounded-full border border-[#343759] bg-[#22233b] flex items-center justify-center shrink-0 text-[#e3c383]">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#e3c383] block font-semibold">
                    Site Visit Hours
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-[#d4daeb]">
                    {PROJECT_INFO.contact.hours}
                  </span>
                </div>
              </div>
            </div>

            {/* Direct WhatsApp Alternative */}
            <div className="pt-2">
              <a
                href={PROJECT_INFO.contact.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex px-6 py-3.5 rounded-full bg-[#22233b] border border-[#343759] hover:border-[#c49a52] text-white text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.16em] items-center justify-center gap-2.5 transition-colors text-center"
              >
                <MessageCircle className="w-4 h-4 text-[#c49a52] shrink-0" />
                <span>Enquire on WhatsApp (999 8 409 309)</span>
              </a>
            </div>
          </MotionItem>

          {/* Right Column: Elevated Porcelain Site Visit Enquiry Card */}
          <MotionCard delay={0.08} hoverY={0} className="lg:col-span-7">
            <div className="bg-white text-[#181a2f] rounded-2xl border border-[#343759] p-6 sm:p-10 shadow-2xl">
              <div className="mb-7 border-b border-[#d8deeb] pb-4 flex items-center justify-between gap-4">
                <div>
                  <span className="editorial-eyebrow text-[11px] font-sans font-bold uppercase tracking-[0.22em] text-[#c49a52]">
                    ENQUIRY FORM
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-serif font-bold text-[#181a2f] mt-1.5">
                    Book Your Site Visit Today
                  </h3>
                </div>
                <Calendar className="w-6 h-6 text-[#c49a52] shrink-0 hidden sm:block" />
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              {!submittedRecord ? (
                <form onSubmit={handleSubmit} noValidate className="space-y-4 sm:space-y-5">
                  {/* Primary Mandatory Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="sv-name" className="text-xs font-semibold uppercase tracking-wider text-[#5C5852] block">
                        Full Name *
                      </label>
                      <input
                        id="sv-name"
                        type="text"
                        required
                        maxLength={120}
                        autoComplete="name"
                        placeholder="e.g. Rajesh Patel"
                        value={formData.fullName}
                        onChange={(e) => updateField('fullName', e.target.value)}
                        aria-invalid={Boolean(errors.fullName)}
                        className="w-full min-h-[46px] rounded-xl bg-[#f3f5fa] border border-[#d8deeb] px-4 py-3 text-base sm:text-sm text-[#181a2f] focus:outline-none focus:border-[#c49a52] focus:bg-white transition-colors"
                      />
                      {errors.fullName && <p className="text-[11px] text-red-600">{errors.fullName}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="sv-mobile" className="text-xs font-semibold uppercase tracking-wider text-[#4b516b] block">
                        Contact Number *
                      </label>
                      <input
                        id="sv-mobile"
                        type="tel"
                        required
                        maxLength={20}
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder="e.g. +91 98765 43210"
                        value={formData.mobile}
                        onChange={(e) => updateField('mobile', e.target.value)}
                        aria-invalid={Boolean(errors.mobile)}
                        className="w-full min-h-[46px] rounded-xl bg-[#f3f5fa] border border-[#d8deeb] px-4 py-3 text-base sm:text-sm text-[#181a2f] focus:outline-none focus:border-[#c49a52] focus:bg-white transition-colors"
                      />
                      {errors.mobile && <p className="text-[11px] text-red-600">{errors.mobile}</p>}
                    </div>
                  </div>

                  {/* Collapsible Toggle for Optional Fields */}
                  <button
                    type="button"
                    onClick={() => setShowMoreDetails((prev) => !prev)}
                    aria-expanded={showMoreDetails}
                    aria-controls="sv-optional-fields"
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-dashed border-[#c5cde0] bg-[#f3f5fa] hover:bg-[#eaeff8] hover:border-[#c49a52] text-xs sm:text-sm font-medium text-[#22233b] transition-colors cursor-pointer"
                  >
                    <span>Load More Details (Optional)</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#c49a52] shrink-0 transition-transform duration-300 ${
                        showMoreDetails ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* Smoothly Expanding Optional Fields */}
                  <AnimatePresence initial={false}>
                    {showMoreDetails && (
                      <motion.div
                        id="sv-optional-fields"
                        key="sv-optional"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="space-y-4 sm:space-y-5 pt-2 border-t border-[#e4e8f2]">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <label htmlFor="sv-email" className="text-xs font-semibold uppercase tracking-wider text-[#4b516b] block">
                                Email Address <span className="font-normal normal-case text-[#7a819c]">(Optional)</span>
                              </label>
                              <input
                                id="sv-email"
                                type="email"
                                maxLength={160}
                                autoComplete="email"
                                placeholder="name@example.com"
                                value={formData.email}
                                onChange={(e) => updateField('email', e.target.value)}
                                className="w-full min-h-[46px] rounded-xl bg-[#f3f5fa] border border-[#d8deeb] px-4 py-3 text-base sm:text-sm text-[#181a2f] focus:outline-none focus:border-[#c49a52] focus:bg-white transition-colors"
                              />
                              {errors.email && <p className="text-[11px] text-red-600">{errors.email}</p>}
                            </div>

                            <div className="space-y-1.5">
                              <label htmlFor="sv-budget" className="text-xs font-semibold uppercase tracking-wider text-[#4b516b] block">
                                Budget <span className="font-normal normal-case text-[#7a819c]">(Optional)</span>
                              </label>
                              <select
                                id="sv-budget"
                                value={formData.budget}
                                onChange={(e) => updateField('budget', e.target.value)}
                                className="w-full min-h-[46px] rounded-xl bg-[#f3f5fa] border border-[#d8deeb] px-4 py-3 text-base sm:text-sm text-[#181a2f] focus:outline-none focus:border-[#c49a52] focus:bg-white cursor-pointer transition-colors"
                              >
                                <option value="">Select budget</option>
                                <option value="1.10 Cr">₹1.10 Cr</option>
                                <option value="1.20 Cr">₹1.20 Cr</option>
                                <option value="1.30 Cr+">₹1.30 Cr+</option>
                                <option value="Flexible / Any Budget">Flexible / Any Budget</option>
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <label htmlFor="sv-date" className="text-xs font-semibold uppercase tracking-wider text-[#4b516b] block">
                                Preferred Site Visit Date <span className="font-normal normal-case text-[#7a819c]">(Optional)</span>
                              </label>
                              <input
                                id="sv-date"
                                type="date"
                                min={todayIso || undefined}
                                value={formData.visitDate}
                                onChange={(e) => updateField('visitDate', e.target.value)}
                                className="w-full min-h-[46px] rounded-xl bg-[#f3f5fa] border border-[#d8deeb] px-4 py-3 text-base sm:text-sm text-[#181a2f] focus:outline-none focus:border-[#c49a52] focus:bg-white transition-colors"
                              />
                              {errors.visitDate && <p className="text-[11px] text-red-600">{errors.visitDate}</p>}
                            </div>

                            <div className="space-y-1.5">
                              <label htmlFor="sv-preference" className="text-xs font-semibold uppercase tracking-wider text-[#4b516b] block">
                                Unit Preference <span className="font-normal normal-case text-[#7a819c]">(Optional)</span>
                              </label>
                              <select
                                id="sv-preference"
                                value={formData.unitPreference}
                                onChange={(e) => updateField('unitPreference', e.target.value)}
                                className="w-full min-h-[46px] rounded-xl bg-[#f3f5fa] border border-[#d8deeb] px-4 py-3 text-base sm:text-sm text-[#181a2f] focus:outline-none focus:border-[#c49a52] focus:bg-white cursor-pointer transition-colors"
                              >
                                <option value="">Select unit preference</option>
                                <option value="3 BHK">3 BHK</option>
                                <option value="Penthouse">Penthouse</option>
                              </select>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label htmlFor="sv-message" className="text-xs font-semibold uppercase tracking-wider text-[#4b516b] block">
                              Message / Requirements <span className="font-normal normal-case text-[#7a819c]">(Optional)</span>
                            </label>
                            <textarea
                              id="sv-message"
                              rows={3}
                              maxLength={1000}
                              placeholder="Any specific floor preference, Tower A/B request, or questions about the 3 BHK ready apartments..."
                              value={formData.message}
                              onChange={(e) => updateField('message', e.target.value)}
                              className="w-full rounded-xl bg-[#f3f5fa] border border-[#d8deeb] px-4 py-3 text-base sm:text-sm text-[#181a2f] focus:outline-none focus:border-[#c49a52] focus:bg-white resize-none transition-colors"
                            />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <p className="text-xs text-[#2c3048] leading-relaxed pt-1">
                    By clicking <span className="font-semibold text-[#181a2f]">Confirm Site Visit</span> or{' '}
                    <span className="font-semibold text-[#181a2f]">Send via WhatsApp</span>, you agree to the DIWALI SKYZ{' '}
                    <Link
                      href="/terms-and-conditions"
                      className="text-[#9e7839] font-semibold underline decoration-[#c49a52] underline-offset-2 hover:text-[#22233b] transition-colors"
                    >
                      Terms &amp; Conditions
                    </Link>{' '}
                    and{' '}
                    <Link
                      href="/privacy-policy"
                      className="text-[#9e7839] font-semibold underline decoration-[#c49a52] underline-offset-2 hover:text-[#22233b] transition-colors"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </p>

                  <div className="flex flex-col sm:flex-row gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1 py-4 px-6 rounded-full bg-[#22233b] text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#c49a52] disabled:opacity-60 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                    >
                      {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      <span>{isSubmitting ? 'Submitting...' : 'Confirm Site Visit'}</span>
                    </button>

                    <a
                      href={buildWhatsAppUrl(formData)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-4 px-6 rounded-full border border-[#d8deeb] bg-[#f3f5fa] text-[#181a2f] hover:border-[#c49a52] hover:text-[#c49a52] text-xs font-semibold uppercase tracking-[0.16em] flex items-center justify-center gap-2 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-[#c49a52] shrink-0" />
                      <span>Send via WhatsApp</span>
                    </a>
                  </div>
                </form>
              ) : (
                <div className="p-8 rounded-2xl bg-[#f3f5fa] border border-[#d8deeb] text-center space-y-5">
                  <div className="w-14 h-14 rounded-full bg-white text-[#c49a52] border border-[#d8deeb] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div className="space-y-1.5">
                    <h4 className="text-2xl font-serif font-bold text-[#181a2f]">
                      {LEAD_CONFIRMATION_MESSAGE}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#4b516b] max-w-md mx-auto leading-relaxed">
                      We have received your site visit request for{' '}
                      <strong className="text-[#181a2f]">DIWALI SKYZ</strong>
                      {submittedRecord.visitDate ? (
                        <>
                          {' '}
                          on <strong className="text-[#c49a52]">{submittedRecord.visitDate}</strong>
                        </>
                      ) : null}
                      {submittedRecord.unitPreference ? (
                        <>
                          {' '}
                          for <strong className="text-[#181a2f]">{submittedRecord.unitPreference}</strong>
                        </>
                      ) : null}
                      . Our team will reach out shortly.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <a
                      href={buildWhatsAppUrl(submittedRecord)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#22233b] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#c49a52] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-[#e3c383]" />
                      <span>Share Pass on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedRecord(null);
                        setSubmitError('');
                        setErrors({});
                      }}
                      className="px-6 py-3 rounded-full border border-[#d8deeb] bg-white text-xs font-semibold uppercase tracking-wider text-[#4b516b] hover:text-[#181a2f] cursor-pointer"
                    >
                      Book Another Slot
                    </button>
                  </div>
                </div>
              )}
            </div>
          </MotionCard>
        </div>
      </div>
    </section>
  );
}
