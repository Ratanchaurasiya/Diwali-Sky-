'use client';

import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('DIWALI SKYZ UI error boundary caught an unexpected error:', error, info?.componentStack);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center px-4 py-20 bg-[#f3f5fa] text-[#181a2f]">
          <div className="max-w-md w-full bg-white border border-[#d8deeb] rounded-2xl p-8 text-center shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#f3f5fa] border border-[#c49a52]/40 text-[#c49a52] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-[#181a2f]">
              Something went wrong
            </h2>
            <p className="text-xs sm:text-sm text-[#4b516b] leading-relaxed">
              A section of the page encountered an unexpected issue. Please reload to continue exploring DIWALI SKYZ.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#22233b] hover:bg-[#c49a52] text-white text-xs font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reload Page</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
