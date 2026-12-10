import React from 'react';

/**
 * ADVAITYA™ PROJECTS — Developer brand mark matching the official DIWALI SKYZ brochure.
 * Use variant="light" on dark/transparent backgrounds, variant="default" on light backgrounds.
 */
export default function AdvaityaLogo({ variant = 'default', className = 'h-7' }) {
  const colorClass = variant === 'light' ? 'text-white' : 'text-[#22233b]';

  return (
    <svg
      viewBox="0 0 260 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="ADVAITYA PROJECTS"
      className={`w-auto shrink-0 ${colorClass} ${className}`}
    >
      {/* Geometric ADVAITYA wordmark with open chevron A's */}
      {/* A */}
      <path d="M4 33L14.5 9H19.5L30 33H24.6L17 15.2L9.4 33H4Z" fill="currentColor" />
      {/* D */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M36 9H48.5C55.8 9 60.5 13.8 60.5 21C60.5 28.2 55.8 33 48.5 33H36V9ZM41.2 13.7V28.3H48.2C52.7 28.3 55.2 25.4 55.2 21C55.2 16.6 52.7 13.7 48.2 13.7H41.2Z"
        fill="currentColor"
      />
      {/* V */}
      <path d="M64.5 9H70L78 27.2L86 9H91.5L80.6 33H75.4L64.5 9Z" fill="currentColor" />
      {/* A */}
      <path d="M92.5 33L103 9H108L118.5 33H113.1L105.5 15.2L97.9 33H92.5Z" fill="currentColor" />
      {/* I */}
      <path d="M124.5 9H129.8V33H124.5V9Z" fill="currentColor" />
      {/* T */}
      <path d="M136.5 9H158.5V13.7H150.1V33H144.9V13.7H136.5V9Z" fill="currentColor" />
      {/* Y */}
      <path d="M161.5 9H167.3L174.5 20.1L181.7 9H187.5L177.1 24.5V33H171.9V24.5L161.5 9Z" fill="currentColor" />
      {/* A */}
      <path d="M187.5 33L198 9H203L213.5 33H208.1L200.5 15.2L192.9 33H187.5Z" fill="currentColor" />
      {/* TM */}
      <text
        x="216"
        y="14"
        fill="currentColor"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="Manrope, system-ui, sans-serif"
        letterSpacing="0.5"
      >
        TM
      </text>

      {/* Bottom Rule + PROJECTS + Bottom Rule */}
      <line x1="6" y1="47" x2="54" y2="47" stroke="currentColor" strokeWidth="1.8" />
      <text
        x="110"
        y="50.5"
        textAnchor="middle"
        fill="currentColor"
        fontSize="10.5"
        fontWeight="600"
        fontFamily="Manrope, system-ui, sans-serif"
        letterSpacing="4.2"
      >
        PROJECTS
      </text>
      <line x1="164" y1="47" x2="212" y2="47" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
