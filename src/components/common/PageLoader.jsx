import React from 'react';
import { Building2 } from 'lucide-react';
import BrandLogo from '../branding/BrandLogo';

/**
 * PageLoader - Architectural skeleton & progress loader for lazy-loaded routes.
 */
export default function PageLoader() {
  return (
    <div
      className="min-h-[75vh] w-full flex flex-col items-center justify-center space-y-8 px-4 pt-24 bg-[#f3f5fa] animate-fadeIn"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center space-y-4">
        <div className="relative flex items-center justify-center">
          <div className="w-24 h-24 rounded-full border-2 border-[#d8deeb] border-t-[#22233b] animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <BrandLogo className="h-14" />
          </div>
        </div>

        <div className="inline-flex items-center gap-2 text-xs font-sans font-semibold uppercase tracking-[0.2em] text-[#4b516b]">
          <Building2 className="w-4 h-4 text-[#c49a52]" />
          <span>Loading DIWALI SKYZ...</span>
        </div>
      </div>

      {/* Skeleton layout preview matching card grid */}
      <div className="w-full max-w-4xl grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[0, 1, 2].map((idx) => (
          <div key={idx} className="bg-white border border-[#d8deeb] p-4 space-y-3 rounded-xl">
            <div className="h-28 bg-[#eef2f9] animate-pulse rounded-lg" />
            <div className="h-3 w-3/4 bg-[#dce2f0] animate-pulse rounded" />
            <div className="h-2.5 w-1/2 bg-[#eef2f9] animate-pulse rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
