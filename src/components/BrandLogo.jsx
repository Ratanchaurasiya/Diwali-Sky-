import React from 'react';

/**
 * DIWALI SKYZ official HD brand logo (1305x1443 transparent WebP).
 * Use variant="light" on dark backgrounds.
 */
const BrandLogo = ({ variant = 'default', className = 'h-[41px]' }) => (
  <img
    src={variant === 'light' ? '/logo-light.webp' : '/logo.webp'}
    alt="DIWALI SKYZ — Vaishnodevi Circle, Ahmedabad"
    width="1305"
    height="1443"
    decoding="async"
    className={`w-auto shrink-0 object-contain ${className}`}
  />
);

export default BrandLogo;
