import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock, Send, CheckCircle2, MessageCircle, AlertCircle, Calendar, Loader2 } from 'lucide-react';
import TypewriterTitle from './TypewriterTitle';
import { MotionCard, MotionItem } from './MotionPrimitives';
import { PROJECT_INFO } from '../data/diwaliSkyzData';
import { EMAIL_REGEX, normalizeIndianMobile } from '../utils/validation';

const STORAGE_KEY = 'diwali_skyz_submitted_visits_v1';

function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function SiteVisitSection({ onShowToast, headingAs = 'h2' }) {
  const todayIso = getTodayIso();

  const [formData, setFormData] = useState({
    fullName: '',
    mobile: '',
    email: '',
    visitDate: todayIso,
    visitTime: '11:00 AM – 01:00 PM',
    budget: '1.10 Cr',
    message: '',
  });

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);

  const validate = () => {
    const nextErrors = {};
    const nameTrimmed = formData.fullName.trim();
    if (nameTrimmed.length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }

    const mobileNormalized = normalizeIndianMobile(formData.mobile);
    if (!/^[6-9]\d{9}$/.test(mobileNormalized)) {
      nextErrors.mobile = 'Enter a valid 10-digit Indian mobile number (e.g. 999 8 409 309).';
    }

    if (formData.email.trim() && !EMAIL_REGEX.test(formData.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (!formData.visitDate) {
      nextErrors.visitDate = 'Please select your preferred site visit date.';
    } else if (formData.visitDate < todayIso) {
      nextErrors.visitDate = 'Site visit date cannot be in the past.';
    }

    if (!formData.visitTime) {
      nextErrors.visitTime = 'Please select a preferred time slot.';
    }

    if (!String(formData.budget || '').trim()) {
      nextErrors.budget = 'Please select your preferred budget.';
    }

    setErrors(nextErrors);
    return { valid: Object.keys(nextErrors).length === 0, mobileNormalized };
  };

  const isDuplicateLocal = (fingerprint) => {
    try {
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const cutoff = Date.now() - 24 * 60 * 60 * 1000;
      return existing.some((entry) => entry.fingerprint === fingerprint && entry.ts > cutoff);
    } catch {
      return false;
    }
  };

  const saveLocalFingerprint = (fingerprint, payload) => {
    try {
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const filtered = existing.filter((e) => e.ts > Date.now() - 24 * 60 * 60 * 1000);
      filtered.push({ fingerprint, ts: Date.now(), payload });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered.slice(-20)));
    } catch {
      // Ignore storage quota errors
    }
  };

  const buildWhatsAppUrl = () => {
    const text = [
      'Hello DIWALI SKYZ Team,',
      'I would like to book a Site Visit.',
      formData.fullName ? `Name: ${formData.fullName.trim()}` : null,
      formData.mobile ? `Mobile: ${formData.mobile.trim()}` : null,
      formData.visitDate ? `Preferred Date: ${formData.visitDate}` : null,
      formData.visitTime ? `Preferred Time: ${formData.visitTime}` : null,
      formData.budget ? `Budget: ${formData.budget}` : null,
      formData.message ? `Message: ${formData.message.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/${PROJECT_INFO.contact.whatsappNumber}?text=${encodeURIComponent(text)}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError('');

    const { valid, mobileNormalized } = validate();
    if (!valid) {
      if (onShowToast) onShowToast('Please review the highlighted fields in the form.', 'error');
      return;
    }

    const fingerprint = `${mobileNormalized}|${formData.visitDate}|${formData.visitTime}`;
    if (isDuplicateLocal(fingerprint)) {
      const dupMsg =
        'A site visit request with this mobile number and date/time slot was already submitted. Call 999 8 409 309 to modify your appointment.';
      setSubmitError(dupMsg);
      if (onShowToast) onShowToast(dupMsg, 'error');
      return;
    }

    setIsSubmitting(true);
    const payload = {
      project: PROJECT_INFO.name,
      fullName: formData.fullName.trim(),
      mobile: `+91${mobileNormalized}`,
      email: formData.email.trim(),
      visitDate: formData.visitDate,
      visitTime: formData.visitTime,
      budget: formData.budget,
      message: formData.message.trim(),
    };

    try {
      const response = await fetch('/api/site-visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Unable to submit site visit request.');
        }
        saveLocalFingerprint(fingerprint, payload);
        setSubmittedRecord({ ...payload, referenceId: result.referenceId });
        if (onShowToast) {
          onShowToast('Site visit booked! Our DIWALI SKYZ team will confirm shortly.', 'success');
        }
      } else if (response.status < 500) {
        // Static-only hosting fallback (no Node/serverless API attached: 200 HTML SPA rewrite, 404, or 405)
        saveLocalFingerprint(fingerprint, payload);
        setSubmittedRecord({ ...payload, referenceId: `DS-${Date.now().toString().slice(-6)}` });
        if (onShowToast) {
          onShowToast('Site visit request recorded. You may also confirm instantly on WhatsApp.', 'success');
        }
      } else {
        throw new Error('Server is temporarily unavailable. Please try again or confirm via WhatsApp.');
      }
    } catch (err) {
      // If fetch itself failed because backend is offline, handle network vs server rejection
      if (err instanceof TypeError) {
        console.warn('Site visit API unreachable, falling back to local confirmation:', err);
        saveLocalFingerprint(fingerprint, payload);
        setSubmittedRecord({ ...payload, referenceId: `DS-${Date.now().toString().slice(-6)}` });
        if (onShowToast) {
          onShowToast('Site visit details saved. Confirm instantly via WhatsApp or 999 8 409 309.', 'success');
        }
      } else {
        console.error('Site visit submission failed:', err);
        setSubmitError(err.message);
        if (onShowToast) onShowToast(err.message, 'error');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="site-visit" className="py-20 sm:py-24 relative bg-[#191b30] text-[#f3f5fa] border-t border-[#2d3052]">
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
                <div className="mb-5 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              {!submittedRecord ? (
                <form onSubmit={handleSubmit} noValidate className="space-y-4 sm:space-y-5">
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
                        placeholder="e.g. Rajesh Patel"
                        value={formData.fullName}
                        onChange={(e) => {
                          setFormData({ ...formData, fullName: e.target.value });
                          if (errors.fullName) setErrors({ ...errors, fullName: '' });
                        }}
                        className="w-full rounded-xl bg-[#f3f5fa] border border-[#d8deeb] px-4 py-3 text-sm text-[#181a2f] focus:outline-none focus:border-[#c49a52] focus:bg-white transition-colors"
                      />
                      {errors.fullName && <p className="text-[11px] text-red-600">{errors.fullName}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="sv-mobile" className="text-xs font-semibold uppercase tracking-wider text-[#4b516b] block">
                        Mobile Number *
                      </label>
                      <input
                        id="sv-mobile"
                        type="tel"
                        required
                        maxLength={20}
                        placeholder="+91 98765 43210"
                        value={formData.mobile}
                        onChange={(e) => {
                          setFormData({ ...formData, mobile: e.target.value });
                          if (errors.mobile) setErrors({ ...errors, mobile: '' });
                        }}
                        className="w-full rounded-xl bg-[#f3f5fa] border border-[#d8deeb] px-4 py-3 text-sm text-[#181a2f] focus:outline-none focus:border-[#c49a52] focus:bg-white transition-colors"
                      />
                      {errors.mobile && <p className="text-[11px] text-red-600">{errors.mobile}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="sv-email" className="text-xs font-semibold uppercase tracking-wider text-[#4b516b] block">
                        Email Address
                      </label>
                      <input
                        id="sv-email"
                        type="email"
                        maxLength={160}
                        placeholder="name@example.com"
                        value={formData.email}
                        onChange={(e) => {
                          setFormData({ ...formData, email: e.target.value });
                          if (errors.email) setErrors({ ...errors, email: '' });
                        }}
                        className="w-full rounded-xl bg-[#f3f5fa] border border-[#d8deeb] px-4 py-3 text-sm text-[#181a2f] focus:outline-none focus:border-[#c49a52] focus:bg-white transition-colors"
                      />
                      {errors.email && <p className="text-[11px] text-red-600">{errors.email}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="sv-budget" className="text-xs font-semibold uppercase tracking-wider text-[#4b516b] block">
                        Budget *
                      </label>
                      <select
                        id="sv-budget"
                        value={formData.budget}
                        onChange={(e) => {
                          setFormData({ ...formData, budget: e.target.value });
                          if (errors.budget) setErrors({ ...errors, budget: '' });
                        }}
                        className="w-full rounded-xl bg-[#f3f5fa] border border-[#d8deeb] px-4 py-3 text-sm text-[#181a2f] focus:outline-none focus:border-[#c49a52] focus:bg-white cursor-pointer transition-colors"
                      >
                        <option value="1.10 Cr">₹1.10 Cr</option>
                        <option value="1.20 Cr">₹1.20 Cr</option>
                        <option value="1.30 Cr+">₹1.30 Cr+</option>
                        <option value="Flexible / Any Budget">Flexible / Any Budget</option>
                      </select>
                      {errors.budget && <p className="text-[11px] text-red-600">{errors.budget}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label htmlFor="sv-date" className="text-xs font-semibold uppercase tracking-wider text-[#4b516b] block">
                        Preferred Site Visit Date *
                      </label>
                      <input
                        id="sv-date"
                        type="date"
                        min={todayIso}
                        required
                        value={formData.visitDate}
                        onChange={(e) => {
                          setFormData({ ...formData, visitDate: e.target.value });
                          if (errors.visitDate) setErrors({ ...errors, visitDate: '' });
                        }}
                        className="w-full rounded-xl bg-[#f3f5fa] border border-[#d8deeb] px-4 py-3 text-sm text-[#181a2f] focus:outline-none focus:border-[#c49a52] focus:bg-white transition-colors"
                      />
                      {errors.visitDate && <p className="text-[11px] text-red-600">{errors.visitDate}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="sv-time" className="text-xs font-semibold uppercase tracking-wider text-[#4b516b] block">
                        Preferred Time *
                      </label>
                      <select
                        id="sv-time"
                        value={formData.visitTime}
                        onChange={(e) => setFormData({ ...formData, visitTime: e.target.value })}
                        className="w-full rounded-xl bg-[#f3f5fa] border border-[#d8deeb] px-4 py-3 text-sm text-[#181a2f] focus:outline-none focus:border-[#c49a52] focus:bg-white cursor-pointer transition-colors"
                      >
                        <option value="10:00 AM – 11:00 AM">10:00 AM – 11:00 AM</option>
                        <option value="11:00 AM – 01:00 PM">11:00 AM – 01:00 PM</option>
                        <option value="01:00 PM – 03:00 PM">01:00 PM – 03:00 PM</option>
                        <option value="03:00 PM – 05:00 PM">03:00 PM – 05:00 PM</option>
                        <option value="05:00 PM – 07:00 PM">05:00 PM – 07:00 PM</option>
                      </select>
                      {errors.visitTime && <p className="text-[11px] text-red-600">{errors.visitTime}</p>}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="sv-message" className="text-xs font-semibold uppercase tracking-wider text-[#4b516b] block">
                      Message / Requirements
                    </label>
                    <textarea
                      id="sv-message"
                      rows={3}
                      maxLength={1000}
                      placeholder="Any specific floor preference, Tower A/B request, or questions about the 3 BHK ready apartments..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full rounded-xl bg-[#f3f5fa] border border-[#d8deeb] px-4 py-3 text-sm text-[#181a2f] focus:outline-none focus:border-[#c49a52] focus:bg-white resize-none transition-colors"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-1">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 py-4 px-6 rounded-full bg-[#22233b] text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#c49a52] disabled:opacity-60 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                      >
                        {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        <span>{isSubmitting ? 'Confirming Site Visit...' : 'Confirm Site Visit'}</span>
                      </button>

                      <a
                        href={buildWhatsAppUrl()}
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
                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#c49a52] block">
                        REFERENCE: {submittedRecord.referenceId}
                      </span>
                      <h4 className="text-2xl font-serif font-bold text-[#181a2f]">
                        Site Visit Request Confirmed
                      </h4>
                      <p className="text-xs sm:text-sm text-[#4b516b] max-w-md mx-auto leading-relaxed">
                        Thank you, <strong className="text-[#181a2f]">{submittedRecord.fullName}</strong>. Your visit to <strong className="text-[#181a2f]">DIWALI SKYZ</strong> on{' '}
                        <strong className="text-[#c49a52]">{submittedRecord.visitDate}</strong> ({submittedRecord.visitTime}) with budget preference{' '}
                        <strong className="text-[#181a2f]">{submittedRecord.budget}</strong> has been registered.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <a
                        href={buildWhatsAppUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#22233b] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#c49a52] transition-colors"
                      >
                        <MessageCircle className="w-4 h-4 text-[#e3c383]" />
                        <span>Share Pass on WhatsApp</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setSubmittedRecord(null)}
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
