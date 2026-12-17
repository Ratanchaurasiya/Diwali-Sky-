'use client';

import { useEffect } from 'react';
import { CheckCircle, AlertCircle, X } from 'lucide-react';

const ToastNotification = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4500);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      aria-live={type === 'error' ? 'assertive' : 'polite'}
      className="fixed top-[calc(76px+env(safe-area-inset-top))] inset-x-3 sm:inset-x-4 mx-auto max-w-md lg:top-auto lg:bottom-6 lg:inset-x-auto lg:left-1/2 lg:-translate-x-1/2 lg:w-auto lg:max-w-lg z-[110] animate-fadeIn pointer-events-auto"
    >
      <div
        className={`flex items-start sm:items-center gap-3 px-4 py-3 sm:px-5 sm:py-3.5 rounded-2xl border shadow-2xl ${
          type === 'error'
            ? 'border-red-700/70 text-red-50 bg-red-950/95 backdrop-blur-md'
            : 'border-[#c49a52]/60 text-[#f3f5fa] bg-[#22233b]/95 backdrop-blur-md'
        }`}
      >
        {type === 'error' ? (
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5 sm:mt-0" />
        ) : (
          <CheckCircle className="w-5 h-5 text-[#B69B65] shrink-0 mt-0.5 sm:mt-0" />
        )}
        <span className="text-xs sm:text-sm font-medium leading-snug">{message}</span>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-full text-[#A39F97] hover:text-white transition-colors cursor-pointer shrink-0 ml-auto"
          aria-label="Dismiss toast"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default ToastNotification;
