export const IMAGE_DIMENSIONS = {
  '/images/aerial-two-towers.webp': { width: 1248, height: 832 },
  '/images/brochure-preview-p1.webp': { width: 1200, height: 844 },
  '/images/brochure-preview-p2.webp': { width: 1200, height: 844 },
  '/images/courtyard-garden-clubhouse.webp': { width: 1344, height: 756 },
  '/images/earth-globe.webp': { width: 1600, height: 800 },
  '/images/entrance-lobby.webp': { width: 1344, height: 756 },
  '/images/exterior-evening-elevation.webp': { width: 1152, height: 864 },
  '/images/floorplan-ground.webp': { width: 2200, height: 875 },
  '/images/floorplan-typical.webp': { width: 2200, height: 886 },
  '/images/floorplan-unit.webp': { width: 1548, height: 1412 },
  '/images/gold-bar-50g.webp': { width: 266, height: 427 },
  '/images/hero-twins-day.webp': { width: 1344, height: 756 },
  '/images/interior-balcony.webp': { width: 1248, height: 832 },
  '/images/interior-bathroom.webp': { width: 1344, height: 756 },
  '/images/interior-kitchen.webp': { width: 1248, height: 832 },
  '/images/interior-living-dining.webp': { width: 1344, height: 756 },
  '/images/interior-master-bedroom.webp': { width: 1344, height: 756 },
  '/images/interior-second-bedroom.webp': { width: 1344, height: 756 },
  '/images/urvashi-offer.webp': { width: 731, height: 1024 },
};

export function getImageDimensions(src) {
  return IMAGE_DIMENSIONS[src] || { width: 1344, height: 756 };
}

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
export function getResponsiveImageProps(
  src,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'
) {
  if (!MOBILE_VARIANT_SET.has(src)) {
    return {};
  }
  const mobileSrc = src.replace(/\.webp$/, '-m.webp');
  return {
    srcSet: `${mobileSrc} 640w, ${src} 1344w`,
    sizes,
  };
}
