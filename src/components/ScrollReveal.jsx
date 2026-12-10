import React from 'react';
import { motion } from 'framer-motion';

/**
 * ScrollReveal - Smooth luxury entrance animation for sections, cards, and text blocks.
 * Employs subtle vertical translate, scale settle, and opacity fade with architectural easing.
 */
export default function ScrollReveal({
  children,
  className = '',
  delay = 0,
  duration = 0.65,
  yOffset = 28,
  once = true,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset, scale: 0.99 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once, amount: 0.06 }}
      transition={{
        duration,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
