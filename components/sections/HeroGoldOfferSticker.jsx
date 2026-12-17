'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { isConstrainedDeviceOrNetwork, isTouchViewport } from '@/utils/deviceCapabilities';

const LUXURY_EASE = [0.22, 1, 0.36, 1];
const ENTRANCE_DELAY_MS = 1250;
const VISIBLE_DURATION_MS = 7000;
const LOOP_PAUSE_MS = 1800;

const SPARKLE_OFFSETS = [
  { x: -16, y: -20, size: 11, delay: 0.05 },
  { x: -38, y: -40, size: 8, delay: 0.16 },
  { x: -58, y: -24, size: 13, delay: 0.26 },
  { x: -26, y: -56, size: 8, delay: 0.34 },
  { x: 9, y: -34, size: 9, delay: 0.2 },
  { x: -74, y: -48, size: 10, delay: 0.42 },
];

/**
 * Interactive 3D Sticker-Style 50g Gold Offer showcase anchored inside Hero.
 * Sequence: Urvashi enters first, then the gold offer sticker pops out from her
 * pointing fingertip with a notification bounce, stays visible for 7 seconds,
 * and smoothly fades out while Urvashi remains on screen.
 */
export default function HeroGoldOfferSticker({ onOpenOfferVideo }) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef(null);
  const [isLiteMobile, setIsLiteMobile] = useState(false);
  const [showSticker, setShowSticker] = useState(false);
  const [cycleId, setCycleId] = useState(0);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      const lite = Boolean(
        prefersReducedMotion || isTouchViewport() || isConstrainedDeviceOrNetwork()
      );
      setIsLiteMobile(lite);
      if (lite) {
        setShowSticker(true);
      }
    });
    return () => cancelAnimationFrame(rafId);
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (isLiteMobile) {
      return undefined;
    }

    let active = true;
    let inView = true;
    let timerId;

    const scheduleCycle = (delayMs) => {
      timerId = window.setTimeout(() => {
        if (!active) return;
        if (!inView || document.hidden) {
          scheduleCycle(LOOP_PAUSE_MS);
          return;
        }
        setCycleId((c) => c + 1);
        setShowSticker(true);

        timerId = window.setTimeout(() => {
          if (!active) return;
          setShowSticker(false);
          scheduleCycle(LOOP_PAUSE_MS);
        }, VISIBLE_DURATION_MS);
      }, delayMs);
    };

    const observer =
      containerRef.current && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inView = Boolean(entries[0]?.isIntersecting);
            },
            { threshold: 0.05 }
          )
        : null;

    if (observer && containerRef.current) {
      observer.observe(containerRef.current);
    }

    scheduleCycle(ENTRANCE_DELAY_MS);

    return () => {
      active = false;
      observer?.disconnect();
      window.clearTimeout(timerId);
    };
  }, [isLiteMobile]);

  const simplifyMotion = Boolean(prefersReducedMotion || isLiteMobile);

  return (
    <div
      ref={containerRef}
      className="relative select-none pointer-events-auto flex items-end justify-end overflow-visible"
      style={simplifyMotion ? undefined : { perspective: '1000px' }}
    >
      {/* Wrapper sized for Urvashi with exact aspect ratio (731:1024) */}
      <div className="relative w-[205px] sm:w-[267px] lg:w-[235px] xl:w-[272px] 2xl:w-[300px] aspect-[731/1024] overflow-visible">
        {/* Subtle Warm Burgundy-Gold Aura Behind Urvashi Silhouette */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 0.75 } : { opacity: 0, scale: 0.85 }}
          animate={{ opacity: 0.85, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.35, ease: LUXURY_EASE }}
          aria-hidden="true"
          className="absolute -inset-6 rounded-full pointer-events-none blur-2xl"
          style={{
            background:
              'radial-gradient(circle at 48% 45%, rgba(145, 24, 52, 0.55), rgba(212, 175, 55, 0.2) 55%, transparent 75%)',
          }}
        />

        {/* Scene 1: Urvashi Entrance First (Remains Permanently Visible) */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24, scale: 0.93 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.35, ease: LUXURY_EASE }}
          className="relative z-10 w-full h-full pointer-events-none"
        >
          <Image
            src="/images/urvashi-offer.webp"
            alt="Urvashi presenting the 50 Gram 24K Fine Gold Offer"
            width={731}
            height={1024}
            priority
            className="block w-full h-full object-contain object-bottom drop-shadow-[0_18px_28px_rgba(0,0,0,0.65)] pointer-events-none"
          />
        </motion.div>

        {/* Scene 2 & 3: Fingertip Sparkles + 3D Sticker Pop-Out (Visible 7s, Fade Out, Loop) */}
        <AnimatePresence>
          {showSticker && (
            <motion.div
              key={`gold-offer-popup-${cycleId}`}
              initial={{ opacity: 1 }}
              animate={{ opacity: 1 }}
              exit={{
                opacity: 0,
                scale: prefersReducedMotion ? 1 : 0.86,
                y: prefersReducedMotion ? 0 : -10,
                transition: { duration: 0.65, ease: LUXURY_EASE },
              }}
              className="absolute inset-0 z-20 pointer-events-none overflow-visible"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Fingertip Starburst & Particle Trail (Desktop only for mobile GPU efficiency) */}
              {!simplifyMotion && (
                <div
                  aria-hidden="true"
                  className="absolute z-20 pointer-events-none"
                  style={{ left: '21.8%', top: '17.5%' }}
                >
                  <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: [0, 1, 0.88, 1], scale: [0, 1.55, 0.95, 1.15] }}
                    transition={{
                      duration: 0.85,
                      times: [0, 0.4, 0.7, 1],
                      ease: LUXURY_EASE,
                    }}
                    className="relative -translate-x-1/2 -translate-y-1/2"
                  >
                    <span className="block w-8 h-8 rounded-full bg-[#fbe79e]/45 blur-md" />
                    <motion.span
                      animate={{ rotate: [0, 180, 360], scale: [0.9, 1.2, 0.9] }}
                      transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="w-full h-full fill-[#fff4c2] drop-shadow-[0_0_8px_#d4af37]"
                      >
                        <path d="M12 0L14.6 9.4L24 12L14.6 14.6L12 24L9.4 14.6L0 12L9.4 9.4Z" />
                      </svg>
                    </motion.span>
                  </motion.div>

                  {SPARKLE_OFFSETS.map((sp, idx) => (
                    <motion.span
                      key={idx}
                      initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                      animate={{
                        opacity: [0, 1, 0.85, 0],
                        scale: [0, 1.15, 0.85, 0.2],
                        x: [0, sp.x * 0.55, sp.x, sp.x * 1.15],
                        y: [0, sp.y * 0.55, sp.y, sp.y * 1.2],
                      }}
                      transition={{
                        duration: 2.0,
                        delay: sp.delay,
                        repeat: Infinity,
                        repeatDelay: 0.5,
                        ease: 'easeOut',
                      }}
                      style={{ width: sp.size, height: sp.size }}
                      className="absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="w-full h-full fill-[#fbe79e] drop-shadow-[0_0_6px_rgba(212,175,55,0.95)]"
                      >
                        <path d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7Z" />
                      </svg>
                    </motion.span>
                  ))}
                </div>
              )}

              {/* Pop-Out Notification 3D Gold Sticker */}
              <motion.div
                initial={
                  simplifyMotion
                    ? { opacity: 0, scale: 0.92 }
                    : {
                        opacity: 0,
                        scale: 0.1,
                        x: 42,
                        y: 36,
                        rotateY: -24,
                        rotateX: 16,
                        rotateZ: -10,
                      }
                }
                animate={
                  simplifyMotion
                    ? { opacity: 1, scale: 1 }
                    : {
                        opacity: 1,
                        scale: [0.1, 1.14, 0.94, 1.03, 1],
                        x: 0,
                        y: 0,
                        rotateY: -4,
                        rotateX: 3,
                        rotateZ: -2,
                      }
                }
                transition={{
                  duration: simplifyMotion ? 0.45 : 0.85,
                  times: simplifyMotion ? undefined : [0, 0.48, 0.7, 0.86, 1],
                  ease: LUXURY_EASE,
                }}
                style={
                  simplifyMotion
                    ? undefined
                    : {
                        transformStyle: 'preserve-3d',
                        transformOrigin: '85% 78%',
                      }
                }
                className="pointer-events-auto absolute z-30 -left-[52px] min-[375px]:-left-[62px] sm:-left-[81px] lg:-left-[73px] xl:-left-[82px] 2xl:-left-[88px] top-[15%] lg:top-[16.5%] w-[94px] min-[375px]:w-[98px] sm:w-[119px] lg:w-[106px] xl:w-[120px] 2xl:w-[130px]"
              >
                {/* Subtle Golden Aura Behind Floating 3D Sticker */}
                <motion.div
                  animate={
                    simplifyMotion
                      ? undefined
                      : { opacity: [0.55, 0.9, 0.55], scale: [0.96, 1.06, 0.96] }
                  }
                  transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                  aria-hidden="true"
                  className="absolute -inset-4 rounded-3xl pointer-events-none blur-xl"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(251,231,158,0.45) 0%, rgba(212,175,55,0.28) 45%, transparent 72%)',
                  }}
                />

                {/* Continuous Floating 3D Sticker Card */}
                <motion.button
                  type="button"
                  onClick={() => onOpenOfferVideo?.()}
                  aria-label="50 Gram 24K Fine Gold Offer — click to watch promotional video"
                  animate={
                    simplifyMotion
                      ? undefined
                      : {
                          y: [-5, 5, -5],
                          rotateY: [-6, 6, -6],
                          rotateX: [4, -3, 4],
                        }
                  }
                  transition={{
                    duration: 4.4,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  whileHover={simplifyMotion ? undefined : { scale: 1.06, y: -7 }}
                  whileTap={{ scale: 0.97 }}
                  style={simplifyMotion ? undefined : { transformStyle: 'preserve-3d' }}
                  className="group relative w-full text-left cursor-pointer rounded-[14px] p-[2px] bg-gradient-to-br from-[#fff5c8] via-[#d4af37] to-[#8a5d0b] shadow-[0_18px_30px_rgba(0,0,0,0.78),0_0_22px_rgba(212,175,55,0.45),inset_0_1px_1px_rgba(255,255,255,0.85)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fbe79e]"
                >
                  <div className="relative rounded-[12px] bg-gradient-to-b from-[#2b0812] via-[#120408] to-[#080204] p-1.5 sm:p-2 overflow-hidden border border-[#fbe79e]/40">
                    {!simplifyMotion && (
                      <motion.span
                        aria-hidden="true"
                        animate={{ x: ['-150%', '220%'] }}
                        transition={{
                          duration: 2.6,
                          repeat: Infinity,
                          repeatDelay: 1.6,
                          ease: 'easeInOut',
                        }}
                        className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#fff6cc]/30 to-transparent z-20"
                      />
                    )}

                    <div
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none opacity-80"
                      style={{
                        background:
                          'radial-gradient(circle at 50% 34%, rgba(212,175,55,0.22), transparent 65%)',
                      }}
                    />

                    {/* Header Tag */}
                    <div className="relative z-10 flex items-center justify-center gap-0.5 mb-0.5">
                      <Sparkles className="w-2 h-2 text-[#fbe79e] shrink-0" />
                      <span className="text-[6.5px] sm:text-[7px] font-sans font-bold uppercase tracking-[0.12em] text-[#fbe79e] whitespace-nowrap">
                        24K Fine Gold
                      </span>
                      <Sparkles className="w-2 h-2 text-[#fbe79e] shrink-0" />
                    </div>

                    {/* 50g 24K Ornate Gold Bar */}
                    <div className="relative z-10 flex justify-center my-0.5">
                      <Image
                        src="/images/gold-bar-50g.webp"
                        alt="50g Fine Gold 24K Bar"
                        width={266}
                        height={427}
                        priority
                        className="w-[36px] sm:w-[42px] xl:w-[47px] 2xl:w-[50px] h-auto object-contain drop-shadow-[0_8px_14px_rgba(0,0,0,0.85)] transition-transform duration-500 group-hover:scale-105"
                      />
                      {!simplifyMotion && (
                        <motion.span
                          aria-hidden="true"
                          animate={{ opacity: [0.3, 1, 0.3], scale: [0.7, 1.15, 0.7] }}
                          transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
                          className="absolute top-0.5 right-[24%] w-2.5 h-2.5 pointer-events-none"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            className="w-full h-full fill-[#fff9dc] drop-shadow-[0_0_6px_#d4af37]"
                          >
                            <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z" />
                          </svg>
                        </motion.span>
                      )}
                    </div>

                    {/* Bold Metallic Gold Offer Typography */}
                    <div className="relative z-10 text-center mt-0.5 space-y-0.5">
                      <p className="font-serif font-bold text-[9.5px] sm:text-[10.5px] leading-tight tracking-[0.02em] whitespace-nowrap bg-gradient-to-r from-[#fff3b8] via-[#d4af37] to-[#fbe79e] bg-clip-text text-transparent drop-shadow-[0_2px_6px_rgba(212,175,55,0.4)] m-0">
                        50 GRAM GOLD
                      </p>
                      <div className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-full bg-gradient-to-r from-[#d4af37] to-[#b8860b] shadow-sm">
                        <span className="text-[6.5px] sm:text-[7px] font-sans font-extrabold uppercase tracking-[0.12em] text-[#140507] whitespace-nowrap">
                          GOLD OFFER • 24K
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
