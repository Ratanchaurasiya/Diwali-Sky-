import React from 'react';

/**
 * Architectural Luxury Canvas Background
 * Styled in the DIWALI SKYZ brochure porcelain-blue palette with crisp vertical hairline rules.
 */
export default function Interactive3DBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#f3f5fa]">
      <div className="max-w-7xl mx-auto h-full w-full px-4 sm:px-6 lg:px-8 grid grid-cols-12 pointer-events-none">
        <div className="border-r border-[#d5dceb]/45 h-full hidden lg:block col-span-3" />
        <div className="border-r border-[#d5dceb]/45 h-full hidden lg:block col-span-3" />
        <div className="border-r border-[#d5dceb]/45 h-full hidden lg:block col-span-3" />
        <div className="h-full hidden lg:block col-span-3" />
      </div>
    </div>
  );
}
