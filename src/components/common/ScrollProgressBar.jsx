import React from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

/**
 * ScrollProgressBar - GPU-accelerated scroll depth tracker styled in Brochure Navy & Gold.
 */
export default function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <div className="fixed top-0 left-0 right-0 z-[200] h-[3px] bg-transparent pointer-events-none">
      <motion.div
        className="h-full w-full origin-left bg-gradient-to-r from-[#22233b] via-[#c49a52] to-[#e3c383]"
        style={{ scaleX }}
      />
    </div>
  );
}
