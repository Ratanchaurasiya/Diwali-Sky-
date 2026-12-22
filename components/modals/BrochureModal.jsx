'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Lock,
  Loader2,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { PROJECT_INFO } from '@/lib/diwaliSkyzData';
import {
  LEAD_CONFIRMATION_MESSAGE,
  extractPhoneDigits,
  isValidLeadEmail,
  isValidLeadPhone,
  parseBudgetRange,
  submitLead,
} from '@/services/leadApi';

const BROCHURE_PDF_URL = PROJECT_INFO.media.brochurePdfUrl;

const INITIAL_FORM = {
  fullName: '',
  mobile: '',
  email: '',
  interestedIn: '',
  budget: '',
  message: '',
};

function triggerBrochureDownload(url, filename) {
  if (typeof document === 'undefined' || !url) return;
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export default function BrochureModal({
  isOpen,
  onClose,
  brochureAccess,
  onUnlock,
  onResetAccess,
  onShowToast,
}) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showInlinePdf, setShowInlinePdf] = useState(false);

  useEffect(() => {
    if (!isOpen) return undefined;

    const rafId = requestAnimationFrame(() => {
      setServerError('');
      setFieldErrors({});
      setShowMoreDetails(false);
      setShowInlinePdf(false);
    });

    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (serverError) {
      setServerError('');
    }
  };

  const validateForm = () => {
    const errors = {};
    const trimmedName = formData.fullName.trim();
    const phoneDigits = extractPhoneDigits(formData.mobile);
    const trimmedEmail = formData.email.trim();

    if (trimmedName.length < 2) {
      errors.fullName = 'Please enter your full name (minimum 2 characters).';
    }
    if (!isValidLeadPhone(phoneDigits)) {
      errors.mobile = 'Please enter a valid 10-digit contact number (10 to 15 digits).';
    }
    if (trimmedEmail && !isValidLeadEmail(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    setFieldErrors(errors);
    return { valid: Object.keys(errors).length === 0, phoneDigits };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setServerError('');

    const { valid, phoneDigits } = validateForm();
    if (!valid) return;

    setSubmitting(true);
    try {
      const trimmedName = formData.fullName.trim();
      const trimmedEmail = formData.email.trim();
      const trimmedInterest = formData.interestedIn.trim();
      const trimmedBudget = formData.budget.trim();
      const trimmedMessage = formData.message.trim();
      const { minBudget, maxBudget } = parseBudgetRange(trimmedBudget);
      const configuration = trimmedInterest
        ? trimmedInterest.includes('3 BHK')
          ? '3 BHK'
          : trimmedInterest
        : '';

      await submitLead({
        fullName: trimmedName,
        phone: phoneDigits,
        email: trimmedEmail,
        minBudget,
        maxBudget,
        configuration,
        inquiryType: 'Brochure Download',
        notes: trimmedMessage,
        sourcePage: typeof window !== 'undefined' ? window.location.pathname : '/',
      });

      const unlocked = {
        projectName: PROJECT_INFO.name,
        brochureName: PROJECT_INFO.media.brochureName,
        fullName: trimmedName,
        email: trimmedEmail,
        interestedIn: trimmedInterest,
        budget: trimmedBudget,
        viewUrl: BROCHURE_PDF_URL,
        downloadUrl: BROCHURE_PDF_URL,
      };

      onUnlock?.(unlocked);
      setFormData(INITIAL_FORM);
      setShowMoreDetails(false);
      triggerBrochureDownload(BROCHURE_PDF_URL, PROJECT_INFO.media.brochureDownloadFilename);
      onShowToast?.(LEAD_CONFIRMATION_MESSAGE, 'success');
    } catch (err) {
      setServerError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to submit right now. Please try again in a moment or call us directly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleNewEnquiry = () => {
    setShowInlinePdf(false);
    setServerError('');
    setFieldErrors({});
    onResetAccess?.();
  };

  const isUnlocked = Boolean(brochureAccess?.viewUrl && brochureAccess?.downloadUrl);

  return (
    <div
      className="fixed inset-0 z-[100] bg-[#16182c]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="brochure-modal-title"
      onClick={onClose}
    >
      <div
        className={`relative w-full ${
          isUnlocked && showInlinePdf ? 'max-w-5xl h-[92vh]' : 'max-w-2xl max-h-[94vh]'
        } rounded-2xl bg-[#f7f8fc] border border-[#d8deeb] shadow-2xl flex flex-col overflow-hidden transition-all`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Midnight Navy Header */}
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-4 bg-[#22233b] border-b border-[#343759] text-white shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#2b2d4a] border border-[#c49a52]/40 flex items-center justify-center text-[#e3c383] shrink-0">
              {isUnlocked ? <CheckCircle2 className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-sans uppercase tracking-[0.2em] text-[#e3c383]">
                {isUnlocked ? 'Brochure Access Unlocked' : 'Protected Project Brochure'}
              </p>
              <h3 id="brochure-modal-title" className="text-base sm:text-lg font-serif text-white truncate">
                {PROJECT_INFO.media.brochureName}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close brochure modal"
            className="p-2 rounded-full bg-[#2b2d4a] text-[#d5daea] hover:bg-[#c49a52] hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Content */}
        {!isUnlocked ? (
          <div className="p-5 sm:p-7 overflow-y-auto space-y-5">
            <div className="p-4 rounded-xl bg-white border border-[#d8deeb] flex items-start gap-3">
              <FileText className="w-5 h-5 text-[#c49a52] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-serif text-[#181a2f] font-medium">
                  Submit Your Enquiry to View &amp; Download the Official Brochure
                </p>
                <p className="text-xs text-[#646982] mt-1 leading-relaxed">
                  Includes 3 BHK King Size (260 Sq. Yd.) floor plans, typical &amp; ground layouts, amenities, and
                  verified project specifications for DIWALI SKYZ at Vaishnodevi Circle.
                </p>
              </div>
            </div>

            {serverError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="brochure-fullName"
                    className="block text-[11px] font-sans uppercase tracking-[0.16em] text-[#454a66] mb-1.5 font-medium"
                  >
                    Full Name <span className="text-[#b84c2b]">*</span>
                  </label>
                  <input
                    id="brochure-fullName"
                    type="text"
                    required
                    maxLength={120}
                    autoComplete="name"
                    placeholder="e.g. Rajeshbhai Patel"
                    value={formData.fullName}
                    onChange={(e) => handleFieldChange('fullName', e.target.value)}
                    aria-invalid={Boolean(fieldErrors.fullName)}
                    className={`w-full px-3.5 py-2.5 min-h-[46px] rounded-xl bg-white border text-base sm:text-sm text-[#181a2f] placeholder:text-[#8e95ad] focus:outline-none transition-colors ${
                      fieldErrors.fullName
                        ? 'border-red-400 focus:border-red-500'
                        : 'border-[#d8deeb] focus:border-[#c49a52]'
                    }`}
                  />
                  {fieldErrors.fullName && (
                    <p className="text-xs text-red-600 mt-1">{fieldErrors.fullName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="brochure-mobile"
                    className="block text-[11px] font-sans uppercase tracking-[0.16em] text-[#454a66] mb-1.5 font-medium"
                  >
                    Contact Number <span className="text-[#b84c2b]">*</span>
                  </label>
                  <input
                    id="brochure-mobile"
                    type="tel"
                    required
                    maxLength={20}
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="e.g. 999 8 409 309"
                    value={formData.mobile}
                    onChange={(e) => handleFieldChange('mobile', e.target.value)}
                    aria-invalid={Boolean(fieldErrors.mobile)}
                    className={`w-full px-3.5 py-2.5 min-h-[46px] rounded-xl bg-white border text-base sm:text-sm text-[#181a2f] placeholder:text-[#8e95ad] focus:outline-none transition-colors ${
                      fieldErrors.mobile
                        ? 'border-red-400 focus:border-red-500'
                        : 'border-[#d8deeb] focus:border-[#c49a52]'
                    }`}
                  />
                  {fieldErrors.mobile && (
                    <p className="text-xs text-red-600 mt-1">{fieldErrors.mobile}</p>
                  )}
                </div>
              </div>

              {/* Collapsible Toggle for Optional Fields */}
              <button
                type="button"
                onClick={() => setShowMoreDetails((prev) => !prev)}
                aria-expanded={showMoreDetails}
                aria-controls="brochure-optional-fields"
                className="w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-dashed border-[#c5cde0] bg-white hover:bg-[#eef2f9] hover:border-[#c49a52] text-xs sm:text-sm font-medium text-[#22233b] transition-colors cursor-pointer"
              >
                <span>Load More Details (Optional)</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#c49a52] shrink-0 transition-transform duration-300 ${
                    showMoreDetails ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {showMoreDetails && (
                  <motion.div
                    id="brochure-optional-fields"
                    key="brochure-optional"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="space-y-4 pt-2 border-t border-[#e1e6f0]">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="brochure-email"
                            className="block text-[11px] font-sans uppercase tracking-[0.16em] text-[#454a66] mb-1.5 font-medium"
                          >
                            Email Address <span className="text-[#8e95ad] font-normal normal-case">(Optional)</span>
                          </label>
                          <input
                            id="brochure-email"
                            type="email"
                            maxLength={160}
                            autoComplete="email"
                            placeholder="you@example.com"
                            value={formData.email}
                            onChange={(e) => handleFieldChange('email', e.target.value)}
                            aria-invalid={Boolean(fieldErrors.email)}
                            className={`w-full px-3.5 py-2.5 min-h-[46px] rounded-xl bg-white border text-base sm:text-sm text-[#181a2f] placeholder:text-[#8e95ad] focus:outline-none transition-colors ${
                              fieldErrors.email
                                ? 'border-red-400 focus:border-red-500'
                                : 'border-[#d8deeb] focus:border-[#c49a52]'
                            }`}
                          />
                          {fieldErrors.email && (
                            <p className="text-xs text-red-600 mt-1">{fieldErrors.email}</p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="brochure-interestedIn"
                            className="block text-[11px] font-sans uppercase tracking-[0.16em] text-[#454a66] mb-1.5 font-medium"
                          >
                            Interested In <span className="text-[#8e95ad] font-normal normal-case">(Optional)</span>
                          </label>
                          <select
                            id="brochure-interestedIn"
                            value={formData.interestedIn}
                            onChange={(e) => handleFieldChange('interestedIn', e.target.value)}
                            className="w-full px-3.5 py-2.5 min-h-[46px] rounded-xl bg-white border border-[#d8deeb] focus:border-[#c49a52] text-base sm:text-sm text-[#181a2f] focus:outline-none transition-colors cursor-pointer"
                          >
                            <option value="">Select your requirement</option>
                            {PROJECT_INFO.media.brochureInterests.map((item) => (
                              <option key={item} value={item}>
                                {item}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="brochure-budget"
                          className="block text-[11px] font-sans uppercase tracking-[0.16em] text-[#454a66] mb-1.5 font-medium"
                        >
                          Budget <span className="text-[#8e95ad] font-normal normal-case">(Optional)</span>
                        </label>
                        <select
                          id="brochure-budget"
                          value={formData.budget}
                          onChange={(e) => handleFieldChange('budget', e.target.value)}
                          className="w-full px-3.5 py-2.5 min-h-[46px] rounded-xl bg-white border border-[#d8deeb] focus:border-[#c49a52] text-base sm:text-sm text-[#181a2f] focus:outline-none transition-colors cursor-pointer"
                        >
                          <option value="">Select your budget</option>
                          <option value="1.10 Cr">₹1.10 Cr</option>
                          <option value="1.20 Cr">₹1.20 Cr</option>
                          <option value="1.30 Cr+">₹1.30 Cr+</option>
                          <option value="Flexible / Any Budget">Flexible / Any Budget</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="brochure-message"
                          className="block text-[11px] font-sans uppercase tracking-[0.16em] text-[#454a66] mb-1.5 font-medium"
                        >
                          Message <span className="text-[#8e95ad] font-normal normal-case">(Optional)</span>
                        </label>
                        <textarea
                          id="brochure-message"
                          rows={2}
                          maxLength={1000}
                          placeholder="Preferred floor, possession timeline, or any specific question..."
                          value={formData.message}
                          onChange={(e) => handleFieldChange('message', e.target.value)}
                          className="w-full px-3.5 py-2.5 min-h-[46px] rounded-xl bg-white border border-[#d8deeb] focus:border-[#c49a52] text-base sm:text-sm text-[#181a2f] placeholder:text-[#8e95ad] focus:outline-none transition-colors resize-none"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <p className="text-xs text-[#2c3048] leading-relaxed">
                By clicking <span className="font-semibold text-[#181a2f]">Submit &amp; Unlock Brochure</span>, you agree to the DIWALI SKYZ{' '}
                <Link
                  href="/terms-and-conditions"
                  onClick={onClose}
                  className="text-[#9e7839] font-semibold underline decoration-[#c49a52] underline-offset-2 hover:text-[#22233b] transition-colors"
                >
                  Terms &amp; Conditions
                </Link>{' '}
                and{' '}
                <Link
                  href="/privacy-policy"
                  onClick={onClose}
                  className="text-[#9e7839] font-semibold underline decoration-[#c49a52] underline-offset-2 hover:text-[#22233b] transition-colors"
                >
                  Privacy Policy
                </Link>
                .
              </p>

              <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-[#646982]">
                  <ShieldCheck className="w-4 h-4 text-[#c49a52] shrink-0" />
                  Instant PDF access opens immediately after submission.
                </span>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#22233b] hover:bg-[#c49a52] disabled:opacity-60 text-white text-xs font-sans uppercase tracking-[0.18em] font-semibold transition-colors cursor-pointer shadow-md"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit &amp; Unlock Brochure</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        ) : showInlinePdf ? (
          <div className="flex-1 flex flex-col min-h-0 bg-[#181a2f]">
            <div className="px-4 sm:px-6 py-2.5 bg-[#1b1d33] border-b border-[#343759] flex flex-wrap items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => setShowInlinePdf(false)}
                className="inline-flex items-center gap-1.5 text-[#d5daea] hover:text-[#e3c383] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Options</span>
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={brochureAccess.viewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#3a3d61] text-[#d5daea] hover:border-[#c49a52] hover:text-white transition-colors"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>Open in New Tab</span>
                </a>
                <a
                  href={brochureAccess.downloadUrl}
                  download={PROJECT_INFO.media.brochureDownloadFilename}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#c49a52] hover:bg-[#9e7839] text-white font-semibold uppercase tracking-[0.14em] transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </a>
              </div>
            </div>

            <div className="flex-1 min-h-0 bg-[#141628]">
              <iframe
                title="DIWALI SKYZ Official Brochure PDF"
                src={brochureAccess.viewUrl}
                className="w-full h-full border-0"
              />
            </div>
          </div>
        ) : (
          <div className="p-5 sm:p-7 overflow-y-auto space-y-5">
            <div
              role="status"
              className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-emerald-950">
                  {LEAD_CONFIRMATION_MESSAGE}
                </p>
                <p className="text-xs text-emerald-800 mt-1">
                  Your official <span className="font-medium">{brochureAccess.projectName}</span> brochure download has started. You can also view or save it below.
                </p>
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#d8deeb] flex flex-col sm:flex-row items-center gap-5">
              <div className="w-28 sm:w-32 shrink-0 rounded-xl overflow-hidden border border-[#d8deeb] shadow-sm">
                <Image
                  src="/images/brochure-preview-p1.webp"
                  alt="DIWALI SKYZ Official Brochure cover preview"
                  width={1200}
                  height={844}
                  sizes="128px"
                  className="w-full aspect-[4/3] object-cover"
                />
              </div>

              <div className="flex-1 text-center sm:text-left space-y-2">
                <span className="inline-block text-[10px] font-sans uppercase tracking-[0.2em] text-[#c49a52] font-semibold">
                  {PROJECT_INFO.name} • {PROJECT_INFO.locationShort}
                </span>
                <h4 className="font-serif text-lg sm:text-xl text-[#181a2f]">
                  Official Project Brochure (PDF)
                </h4>
                <p className="text-xs text-[#646982] leading-relaxed">
                  Choose whether you want to open and read the full brochure PDF directly in your browser or save a
                  copy to your device.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <a
                href={brochureAccess.viewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-[#22233b] hover:bg-[#2f3152] text-white text-xs font-sans uppercase tracking-[0.18em] font-semibold transition-all shadow-md"
              >
                <Eye className="w-4 h-4 text-[#e3c383]" />
                <span>View Brochure</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#a7aec4]" />
              </a>

              <a
                href={brochureAccess.downloadUrl}
                download={PROJECT_INFO.media.brochureDownloadFilename}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-[#c49a52] hover:bg-[#9e7839] text-white text-xs font-sans uppercase tracking-[0.18em] font-semibold transition-all shadow-md"
              >
                <Download className="w-4 h-4" />
                <span>Download Brochure</span>
              </a>
            </div>

            <div className="pt-1 flex flex-wrap items-center justify-between gap-3 border-t border-[#d8deeb] text-xs text-[#646982]">
              <button
                type="button"
                onClick={() => setShowInlinePdf(true)}
                className="inline-flex items-center gap-1.5 text-[#22233b] hover:text-[#c49a52] font-medium transition-colors cursor-pointer underline underline-offset-4"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Preview PDF inside this window</span>
              </button>

              <button
                type="button"
                onClick={handleNewEnquiry}
                className="text-[#646982] hover:text-[#181a2f] transition-colors cursor-pointer"
              >
                Submit another enquiry
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
