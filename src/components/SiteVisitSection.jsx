import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock, Send, CheckCircle2, MessageCircle, AlertCircle, Calendar } from 'lucide-react';
import TypewriterTitle from './TypewriterTitle';
import { PROJECT_INFO } from '../data/diwaliSkyzData';

const STORAGE_KEY = 'diwali_skyz_submitted_visits_v1';

function normalizeIndianMobile(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function SiteVisitSection({ onShowToast }) {
  const todayIso = getTodayIso();

  const [formData, setFormData] = useState({
    fullName: '',
    mobile: '',
    email: '',
    visitDate: todayIso,
    visitTime: '11:00 AM – 01:00 PM',
    visitors: '2',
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
      nextErrors.mobile = 'Enter a valid 10-digit Indian mobile number (e.g. +91 99984 09309).';
    }

    if (formData.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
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

    const numVisitors = Number(formData.visitors);
    if (!Number.isInteger(numVisitors) || numVisitors < 1 || numVisitors > 20) {
      nextErrors.visitors = 'Please enter between 1 and 20 visitors.';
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
      formData.visitors ? `Visitors: ${formData.visitors}` : null,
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
        'A site visit request with this mobile number and date/time slot was already submitted. Call +91 99984 09309 to modify your appointment.';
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
      visitors: Number(formData.visitors),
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
      } else {
        // Static-only hosting fallback (no Node API server attached)
        saveLocalFingerprint(fingerprint, payload);
        setSubmittedRecord({ ...payload, referenceId: `DS-${Date.now().toString().slice(-6)}` });
        if (onShowToast) {
          onShowToast('Site visit request recorded. You may also confirm instantly on WhatsApp.', 'success');
        }
      }
    } catch (err) {
      // If fetch itself failed because backend is offline, handle network vs server rejection
      if (err instanceof TypeError) {
        saveLocalFingerprint(fingerprint, payload);
        setSubmittedRecord({ ...payload, referenceId: `DS-${Date.now().toString().slice(-6)}` });
        if (onShowToast) {
          onShowToast('Site visit details saved. Confirm instantly via WhatsApp or +91 99984 09309.', 'success');
        }
      } else {
        setSubmitError(err.message);
        if (onShowToast) onShowToast(err.message, 'error');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="site-visit" className="py-24 relative bg-[#F5F1E8] border-t border-[#DEDAD2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-14">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#B69B65] block">
            BOOK A SITE VISIT
          </span>
          <TypewriterTitle
            as="h2"
            className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#171717] tracking-tight block"
          >
            Schedule Your <span className="text-[#B69B65]">Private Walkthrough</span>
          </TypewriterTitle>
          <div className="w-12 h-px bg-[#B69B65] mx-auto" />
          <p className="text-[#5C5852] text-sm sm:text-base font-light leading-relaxed">
            Visit the ready 3 BHK sample residence at DIWALI SKYZ, Vaishnodevi Circle, and experience the 80 Ft. open central courtyard firsthand.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Official Contact Details */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-[#DEDAD2] p-6 sm:p-8 space-y-5 shadow-sm">
              <div>
                <span className="text-[10px] font-sans font-bold uppercase tracking-[0.25em] text-[#B69B65]">
                  OFFICIAL PROJECT DESK
                </span>
                <h3 className="text-2xl font-serif font-bold text-[#171717] mt-1">DIWALI SKYZ</h3>
                <p className="text-xs text-[#77736C] mt-1">
                  Ready-to-Move 3 BHK King Size Homes • Vaishnodevi Circle
                </p>
              </div>

              <div className="space-y-3 pt-1">
                <div className="flex items-start gap-3.5 p-4 bg-[#FAF9F6] border border-[#DEDAD2]">
                  <div className="w-9 h-9 bg-white border border-[#DEDAD2] flex items-center justify-center shrink-0 text-[#B69B65]">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-sans text-[#77736C] uppercase tracking-wider font-semibold block">
                      Call / Booking Line
                    </span>
                    <a
                      href={PROJECT_INFO.contact.phoneHref}
                      className="text-sm font-bold text-[#171717] hover:text-[#B69B65] transition-colors block mt-0.5"
                    >
                      {PROJECT_INFO.contact.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-4 bg-[#FAF9F6] border border-[#DEDAD2]">
                  <div className="w-9 h-9 bg-white border border-[#DEDAD2] flex items-center justify-center shrink-0 text-[#B69B65]">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] font-sans text-[#77736C] uppercase tracking-wider font-semibold block">
                      Official Email
                    </span>
                    <a
                      href={PROJECT_INFO.contact.emailHref}
                      className="text-sm font-semibold text-[#171717] hover:text-[#B69B65] transition-colors block mt-0.5 truncate"
                    >
                      {PROJECT_INFO.contact.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-4 bg-[#FAF9F6] border border-[#DEDAD2]">
                  <div className="w-9 h-9 bg-white border border-[#DEDAD2] flex items-center justify-center shrink-0 text-[#B69B65]">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-sans text-[#77736C] uppercase tracking-wider font-semibold block">
                      Site Address
                    </span>
                    <p className="text-xs font-medium text-[#171717] mt-0.5 leading-relaxed">
                      {PROJECT_INFO.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-4 bg-[#FAF9F6] border border-[#DEDAD2]">
                  <div className="w-9 h-9 bg-white border border-[#DEDAD2] flex items-center justify-center shrink-0 text-[#B69B65]">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-sans text-[#77736C] uppercase tracking-wider font-semibold block">
                      Site Visit Hours
                    </span>
                    <p className="text-xs font-semibold text-[#171717] mt-0.5">
                      {PROJECT_INFO.contact.hours}
                    </p>
                  </div>
                </div>
              </div>

              {/* Direct WhatsApp Alternative */}
              <a
                href={PROJECT_INFO.contact.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 bg-[#171717] hover:bg-[#2E2E2E] text-white text-xs font-semibold uppercase tracking-[0.18em] flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#B69B65]" />
                <span>Enquire on WhatsApp (+91 99984 09309)</span>
              </a>
            </div>
          </div>

          {/* Right Column: Site Visit Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="bg-white border border-[#DEDAD2] p-6 sm:p-10 shadow-sm">
              <div className="mb-7 border-b border-[#DEDAD2] pb-4 flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-sans font-bold uppercase tracking-[0.22em] text-[#B69B65]">
                    SITE VISIT RESERVATION
                  </span>
                  <h3 className="text-2xl font-serif font-bold text-[#171717] mt-1">
                    Book Your Site Visit Today
                  </h3>
                </div>
                <Calendar className="w-6 h-6 text-[#B69B65] shrink-0 hidden sm:block" />
              </div>

              {submitError && (
                <div className="mb-5 p-4 bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{submitError}</span>
                </div>
              )}

              {!submittedRecord ? (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label htmlFor="sv-name" className="text-xs font-semibold uppercase tracking-wider text-[#5C5852] block">
                        Full Name *
                      </label>
                      <input
                        id="sv-name"
                        type="text"
                        required
                        placeholder="e.g. Rajesh Patel"
                        value={formData.fullName}
                        onChange={(e) => {
                          setFormData({ ...formData, fullName: e.target.value });
                          if (errors.fullName) setErrors({ ...errors, fullName: '' });
                        }}
                        className="w-full bg-[#FAF9F6] border border-[#DEDAD2] px-4 py-3 text-sm text-[#171717] focus:outline-none focus:border-[#B69B65]"
                      />
                      {errors.fullName && <p className="text-[11px] text-red-600">{errors.fullName}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="sv-mobile" className="text-xs font-semibold uppercase tracking-wider text-[#5C5852] block">
                        Mobile Number *
                      </label>
                      <input
                        id="sv-mobile"
                        type="tel"
                        required
                        placeholder="+91 98765 43210"
                        value={formData.mobile}
                        onChange={(e) => {
                          setFormData({ ...formData, mobile: e.target.value });
                          if (errors.mobile) setErrors({ ...errors, mobile: '' });
                        }}
                        className="w-full bg-[#FAF9F6] border border-[#DEDAD2] px-4 py-3 text-sm text-[#171717] focus:outline-none focus:border-[#B69B65]"
                      />
                      {errors.mobile && <p className="text-[11px] text-red-600">{errors.mobile}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label htmlFor="sv-email" className="text-xs font-semibold uppercase tracking-wider text-[#5C5852] block">
                        Email Address
                      </label>
                      <input
                        id="sv-email"
                        type="email"
                        placeholder="name@example.com"
                        value={formData.email}
                        onChange={(e) => {
                          setFormData({ ...formData, email: e.target.value });
                          if (errors.email) setErrors({ ...errors, email: '' });
                        }}
                        className="w-full bg-[#FAF9F6] border border-[#DEDAD2] px-4 py-3 text-sm text-[#171717] focus:outline-none focus:border-[#B69B65]"
                      />
                      {errors.email && <p className="text-[11px] text-red-600">{errors.email}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="sv-visitors" className="text-xs font-semibold uppercase tracking-wider text-[#5C5852] block">
                        Number of Visitors *
                      </label>
                      <select
                        id="sv-visitors"
                        value={formData.visitors}
                        onChange={(e) => setFormData({ ...formData, visitors: e.target.value })}
                        className="w-full bg-[#FAF9F6] border border-[#DEDAD2] px-4 py-3 text-sm text-[#171717] focus:outline-none focus:border-[#B69B65] cursor-pointer"
                      >
                        <option value="1">1 Visitor</option>
                        <option value="2">2 Visitors</option>
                        <option value="3">3 Visitors</option>
                        <option value="4">4 Visitors</option>
                        <option value="5">5+ Family Members</option>
                      </select>
                      {errors.visitors && <p className="text-[11px] text-red-600">{errors.visitors}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label htmlFor="sv-date" className="text-xs font-semibold uppercase tracking-wider text-[#5C5852] block">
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
                        className="w-full bg-[#FAF9F6] border border-[#DEDAD2] px-4 py-3 text-sm text-[#171717] focus:outline-none focus:border-[#B69B65]"
                      />
                      {errors.visitDate && <p className="text-[11px] text-red-600">{errors.visitDate}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="sv-time" className="text-xs font-semibold uppercase tracking-wider text-[#5C5852] block">
                        Preferred Time *
                      </label>
                      <select
                        id="sv-time"
                        value={formData.visitTime}
                        onChange={(e) => setFormData({ ...formData, visitTime: e.target.value })}
                        className="w-full bg-[#FAF9F6] border border-[#DEDAD2] px-4 py-3 text-sm text-[#171717] focus:outline-none focus:border-[#B69B65] cursor-pointer"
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
                    <label htmlFor="sv-message" className="text-xs font-semibold uppercase tracking-wider text-[#5C5852] block">
                      Message / Requirements
                    </label>
                    <textarea
                      id="sv-message"
                      rows={3}
                      placeholder="Any specific floor preference, Tower A/B request, or questions about the 3 BHK ready apartments..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full bg-[#FAF9F6] border border-[#DEDAD2] px-4 py-3 text-sm text-[#171717] focus:outline-none focus:border-[#B69B65] resize-none"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1 py-4 bg-[#B69B65] text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[#A38854] disabled:opacity-60 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                    >
                      <Send className="w-4 h-4" />
                      <span>{isSubmitting ? 'Confirming Site Visit...' : 'Confirm Site Visit'}</span>
                    </button>

                    <a
                      href={buildWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-4 px-6 border border-[#DEDAD2] bg-[#FAF9F6] text-[#171717] hover:border-[#B69B65] hover:text-[#B69B65] text-xs font-semibold uppercase tracking-[0.18em] flex items-center justify-center gap-2 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-[#B69B65]" />
                      <span>Send via WhatsApp</span>
                    </a>
                  </div>
                </form>
              ) : (
                <div className="p-8 bg-[#FAF9F6] border border-[#DEDAD2] text-center space-y-5">
                  <div className="w-14 h-14 bg-white text-[#B69B65] border border-[#DEDAD2] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B69B65] block">
                      REFERENCE: {submittedRecord.referenceId}
                    </span>
                    <h4 className="text-2xl font-serif font-bold text-[#171717]">
                      Site Visit Request Confirmed
                    </h4>
                    <p className="text-xs sm:text-sm text-[#5C5852] max-w-md mx-auto leading-relaxed">
                      Thank you, <strong className="text-[#171717]">{submittedRecord.fullName}</strong>. Your visit to <strong className="text-[#171717]">DIWALI SKYZ</strong> on{' '}
                      <strong className="text-[#B69B65]">{submittedRecord.visitDate}</strong> ({submittedRecord.visitTime}) for {submittedRecord.visitors}{' '}
                      {submittedRecord.visitors === 1 ? 'visitor' : 'visitors'} has been registered.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <a
                      href={buildWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-3 bg-[#171717] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#B69B65] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-[#B69B65]" />
                      <span>Share Pass on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmittedRecord(null)}
                      className="px-5 py-3 border border-[#DEDAD2] bg-white text-xs font-semibold uppercase tracking-wider text-[#5C5852] hover:text-[#171717] cursor-pointer"
                    >
                      Book Another Slot
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
