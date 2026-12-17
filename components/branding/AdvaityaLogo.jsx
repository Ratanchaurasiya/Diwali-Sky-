import Image from 'next/image';

/**
 * ADVAITYA® PROJECTS — Official developer brand logo (1024x166 transparent WebP).
 * Use variant="light" on dark/transparent backgrounds, variant="default" on light backgrounds.
 */
export default function AdvaityaLogo({ variant = 'default', className = 'h-[19px]' }) {
  return (
    <Image
      src={variant === 'light' ? '/advaitya-logo-light.webp' : '/advaitya-logo.webp'}
      alt="ADVAITYA PROJECTS"
      width={1024}
      height={166}
      priority
      draggable={false}
      className={`w-auto shrink-0 object-contain ${className}`}
    />
  );
}
