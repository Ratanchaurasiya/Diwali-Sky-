import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Download, ExternalLink, FileText } from 'lucide-react';
import { PROJECT_INFO } from '../data/diwaliSkyzData';

export default function BrochureModal({ isOpen, onClose }) {
  const [activePage, setActivePage] = useState(1);
  const [viewMode, setViewMode] = useState('pages'); // 'pages' | 'pdf'

  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const modalContent = (
    <div
      className="modal-backdrop-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="brochure-modal-title"
    >
      <div
        className="modal-dialog-container max-w-6xl bg-white border border-[#DEDAD2] shadow-2xl relative flex flex-col max-h-[92vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Toolbar */}
        <div className="p-4 sm:p-5 bg-[#FAF9F6] border-b border-[#DEDAD2] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-white border border-[#DEDAD2] flex items-center justify-center text-[#B69B65]">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-sans font-bold uppercase tracking-[0.2em] text-[#B69B65] block">
                OFFICIAL PROJECT BROCHURE
              </span>
              <h3 id="brochure-modal-title" className="text-base sm:text-lg font-serif font-bold text-[#171717]">
                DIWALI SKYZ — 3 BHK Exclusive Apartments
              </h3>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex bg-white border border-[#DEDAD2] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('pages')}
                className={`px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider cursor-pointer ${
                  viewMode === 'pages' ? 'bg-[#B69B65] text-white' : 'text-[#5C5852]'
                }`}
              >
                Page View
              </button>
              <button
                type="button"
                onClick={() => setViewMode('pdf')}
                className={`px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider cursor-pointer ${
                  viewMode === 'pdf' ? 'bg-[#B69B65] text-white' : 'text-[#5C5852]'
                }`}
              >
                PDF Reader
              </button>
            </div>

            <a
              href={PROJECT_INFO.media.brochureLocalPdf}
              download="DIWALI-SKYZ-Official-Brochure.pdf"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#B69B65] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#A38854] transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </a>

            <a
              href={PROJECT_INFO.media.brochureShortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#DEDAD2] bg-white text-xs font-semibold text-[#171717] hover:border-[#B69B65]"
            >
              <span>Drive Link</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#B69B65]" />
            </a>

            <button
              type="button"
              onClick={onClose}
              className="p-2 bg-[#171717] text-white hover:bg-[#B69B65] transition-colors cursor-pointer"
              aria-label="Close brochure viewer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Viewer Body */}
        {viewMode === 'pages' ? (
          <div className="flex-1 overflow-auto bg-[#F5F1E8] p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-center gap-3">
              {[1, 2].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setActivePage(p)}
                  className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider border cursor-pointer ${
                    activePage === p
                      ? 'bg-[#171717] text-white border-[#171717]'
                      : 'bg-white text-[#5C5852] border-[#DEDAD2]'
                  }`}
                >
                  Brochure Page {p} {p === 1 ? '(Specs & Location)' : '(Floor Plans & Details)'}
                </button>
              ))}
            </div>
            <div className="flex justify-center">
              <img
                src={activePage === 1 ? '/images/brochure-preview-p1.webp' : '/images/brochure-preview-p2.webp'}
                alt={`DIWALI SKYZ Official Brochure Page ${activePage}`}
                loading="lazy"
                decoding="async"
                className="max-w-full h-auto border border-[#DEDAD2] shadow-md bg-white"
              />
            </div>
          </div>
        ) : (
          <div className="flex-1 bg-[#141414] min-h-[70vh]">
            <iframe
              title="DIWALI SKYZ Official Brochure PDF"
              src={PROJECT_INFO.media.brochureLocalPdf}
              className="w-full h-[75vh] border-0"
            />
          </div>
        )}
      </div>
    </div>
  );

  const modalRoot = typeof document !== 'undefined' ? (document.getElementById('modal-root') || document.body) : null;
  return modalRoot ? createPortal(modalContent, modalRoot) : modalContent;
}
