const MOBILE_VARIANT_SET = new Set([
  '/images/hero-twins-day.webp',
  '/images/aerial-two-towers.webp',
  '/images/brochure-preview-p1.webp',
  '/images/brochure-preview-p2.webp',
  '/images/courtyard-garden-clubhouse.webp',
  '/images/entrance-lobby.webp',
  '/images/exterior-evening-elevation.webp',
  '/images/interior-balcony.webp',
  '/images/interior-bathroom.webp',
  '/images/interior-kitchen.webp',
  '/images/interior-living-dining.webp',
  '/images/interior-master-bedroom.webp',
  '/images/interior-second-bedroom.webp',
]);

/**
 * Returns srcSet and sizes attributes for responsive WebP delivery (640w mobile + full desktop).
 */
export function getResponsiveImageProps(src, sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw') {
  if (!MOBILE_VARIANT_SET.has(src)) {
    return {};
  }
  const mobileSrc = src.replace(/\.webp$/, '-m.webp');
  return {
    srcSet: `${mobileSrc} 640w, ${src} 1344w`,
    sizes,
  };
}
