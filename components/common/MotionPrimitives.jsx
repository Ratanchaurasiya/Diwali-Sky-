'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { useIsTouchViewport } from '@/hooks/useIsTouchViewport';

const LUXURY_EASE = [0.22, 1, 0.36, 1];

function useDisableParallax() {
  const prefersReducedMotion = useReducedMotion();
  const isTouch = useIsTouchViewport();
  return Boolean(prefersReducedMotion || isTouch);
}

/**
 * Scroll-linked vertical parallax container for images and visual showcases.
 * Automatically disables heavy scroll-linked transforms on reduced-motion and touch/mobile devices.
 */
export function ParallaxFrame({ children, className = '', offset = 28 }) {
  const ref = useRef(null);
  const disableParallax = useDisableParallax();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const rawY = useTransform(scrollYProgress, [0, 1], [offset, -offset]);
  const y = useSpring(rawY, { stiffness: 110, damping: 24, mass: 0.35 });

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div
        style={disableParallax ? undefined : { y }}
        className={`w-full h-full ${disableParallax ? '' : 'will-change-transform'}`}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-linked scale & elevation container for major showcase blocks.
 */
export function ScrollScaleFrame({ children, className = '' }) {
  const ref = useRef(null);
  const disableParallax = useDisableParallax();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'center center'],
  });

  const rawScale = useTransform(scrollYProgress, [0, 1], [0.96, 1]);
  const rawY = useTransform(scrollYProgress, [0, 1], [28, 0]);
  const scale = useSpring(rawScale, { stiffness: 120, damping: 24, mass: 0.35 });
  const y = useSpring(rawY, { stiffness: 120, damping: 24, mass: 0.35 });

  return (
    <motion.div
      ref={ref}
      style={disableParallax ? undefined : { scale, y }}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.55, ease: LUXURY_EASE }}
      className={`${disableParallax ? '' : 'will-change-transform'} ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Animated luxury card with staggered scroll entrance and tactile hover lift.
 */
export function MotionCard({
  children,
  className = '',
  delay = 0,
  hoverY = -5,
  as = 'div',
}) {
  const Component = motion[as] || motion.div;
  const isTouch = useIsTouchViewport();

  return (
    <Component
      initial={{ opacity: 0, y: isTouch ? 12 : 20, scale: isTouch ? 1 : 0.99 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.08 }}
      whileHover={
        hoverY && !isTouch ? { y: hoverY, transition: { duration: 0.25, ease: LUXURY_EASE } } : undefined
      }
      transition={{
        duration: isTouch ? 0.35 : 0.5,
        delay: isTouch ? Math.min(delay, 0.12) : delay,
        ease: LUXURY_EASE,
      }}
      className={className}
    >
      {children}
    </Component>
  );
}

/**
 * Subtle staggered reveal item for rows, badges, and text blocks.
 */
export function MotionItem({ children, className = '', delay = 0, y = 18 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.45, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
