import React, { useEffect } from 'react';
import { CheckCircle, AlertCircle, X } from 'lucide-react';

const ToastNotification = ({ message, type = 'success', onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4500);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed top-24 right-4 sm:right-6 z-50 max-w-[calc(100vw-2rem)] animate-fadeIn">
      <div
        className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl border shadow-2xl ${
          type === 'error'
            ? 'border-red-700/70 text-red-50 bg-red-950'
            : 'border-[#c49a52]/60 text-[#f3f5fa] bg-[#22233b]'
        }`}
      >
        {type === 'error' ? (
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
        ) : (
          <CheckCircle className="w-5 h-5 text-[#B69B65] shrink-0" />
        )}
        <span className="text-xs sm:text-sm font-medium">{message}</span>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-full text-[#A39F97] hover:text-white transition-colors cursor-pointer shrink-0"
          aria-label="Dismiss toast"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default ToastNotification;
