'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  ShieldCheck,
  MapPin,
  ArrowUpRight,
  FileText,
} from 'lucide-react';
import AnimatedCounter from '@/components/common/AnimatedCounter';
import HeroGoldOfferSticker from '@/components/sections/HeroGoldOfferSticker';
import { PROJECT_INFO } from '@/lib/diwaliSkyzData';
import { useLayoutActions } from '@/hooks/useLayoutActions';
import {
  isConstrainedDeviceOrNetwork,
  isTouchViewport,
  prefersReducedMotionQuery,
} from '@/utils/deviceCapabilities';

const HERO_VIDEO = {
  desktopSrc: '/videos/diwali-skyz-cinematic.mp4',
  mobileSrc: '/videos/diwali-skyz-cinematic-mobile.mp4',
  poster: '/images/hero-twins-day.webp',
  alt: 'DIWALI SKYZ Twin Towers at Vaishnodevi Circle, Ahmedabad',
};

const MARQUEE_ITEMS = [
  'Ready to Move',
  '3 Master Bedrooms',
  'All Corner Flats',
  'Only 4 Apartments per Floor',
  'Vaishnodevi Circle',
  'Zero Commercial Spaces',
  'Vaishnodevi Junction',
];

const LUXURY_EASE = [0.22, 1, 0.36, 1];

const Hero = ({ onOpenBrochure, onOpenOfferVideo }) => {
  const layoutActions = useLayoutActions();
  const handleOpenBrochure = onOpenBrochure || layoutActions.onOpenBrochure;
  const handleOpenOfferVideo = onOpenOfferVideo || layoutActions.onOpenOfferVideo;

  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const [videoReady, setVideoReady] = useState(false);
  const [envFlags, setEnvFlags] = useState({
    disableParallax: false,
    enableBackgroundVideo: false,
    heroVideoSrc: HERO_VIDEO.desktopSrc,
  });

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      const reducedMotion = prefersReducedMotionQuery();
      const touchOrSmall = isTouchViewport();
      const constrained = isConstrainedDeviceOrNetwork();
      setEnvFlags({
        disableParallax: Boolean(reducedMotion || touchOrSmall || constrained),
        enableBackgroundVideo: !reducedMotion && !constrained,
        heroVideoSrc: touchOrSmall ? HERO_VIDEO.mobileSrc : HERO_VIDEO.desktopSrc,
      });
    });
    return () => cancelAnimationFrame(rafId);
  }, []);

  const { disableParallax, enableBackgroundVideo, heroVideoSrc } = envFlags;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useSpring(useTransform(scrollYProgress, [0, 1], [0, 90]), {
    stiffness: 110,
    damping: 26,
  });
  const bgScale = useSpring(useTransform(scrollYProgress, [0, 1], [1, 1.08]), {
    stiffness: 110,
    damping: 26,
  });
  const contentY = useSpring(useTransform(scrollYProgress, [0, 1], [0, -38]), {
    stiffness: 110,
    damping: 26,
  });
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.28]);

  useEffect(() => {
    if (!enableBackgroundVideo) return undefined;
    const videoEl = videoRef.current;
    const sectionEl = sectionRef.current;
    if (!videoEl || !sectionEl) return undefined;

    videoEl.muted = true;
    let inView = true;

    const syncPlayback = () => {
      if (inView && !document.hidden) {
        const playPromise = videoEl.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }
      } else if (!videoEl.paused) {
        videoEl.pause();
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inView = Boolean(entries[0]?.isIntersecting);
              syncPlayback();
            },
            { threshold: 0.05 }
          )
        : null;

    observer?.observe(sectionEl);
    document.addEventListener('visibilitychange', syncPlayback);
    syncPlayback();

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
    };
  }, [enableBackgroundVideo, heroVideoSrc]);

  const handleVideoEnded = (e) => {
    const videoEl = e.currentTarget;
    videoEl.currentTime = 0;
    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  };

  return (
    <>
      <section
        ref={sectionRef}
        id="hero"
        aria-label="DIWALI SKYZ introduction"
        className="relative min-h-[min(100svh,1080px)] flex items-end text-white overflow-hidden bg-[#16182c]"
      >
        {/* Background LCP Image + Progressive Looping Video (Opacity 0.58) */}
        <motion.div
          style={disableParallax ? undefined : { y: bgY, scale: bgScale }}
          className={`absolute inset-0 ${disableParallax ? '' : 'will-change-transform'}`}
        >
          <Image
            src={HERO_VIDEO.poster}
            alt={HERO_VIDEO.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-[0.58]"
          />
          {enableBackgroundVideo && (
            <video
              ref={videoRef}
              src={heroVideoSrc}
              poster={HERO_VIDEO.poster}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              onCanPlay={() => setVideoReady(true)}
              onEnded={handleVideoEnded}
              aria-label={HERO_VIDEO.alt}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                videoReady ? 'opacity-[0.58]' : 'opacity-0'
              }`}
            />
          )}
        </motion.div>

        {/* Brochure Midnight Navy Vignette */}
        <div
          className="absolute inset-0 z-[1] pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(18,20,36,.56) 0%, rgba(22,24,44,.20) 40%, rgba(18,20,36,.85) 100%)',
          }}
        />

        {/* Hero Foreground Container with Scroll Motion */}
        <motion.div
          style={disableParallax ? undefined : { y: contentY, opacity: contentOpacity }}
          className={`relative z-[2] w-[min(1200px,calc(100%-32px))] sm:w-[min(1200px,calc(100%-48px))] mx-auto pt-[130px] sm:pt-[150px] pb-10 ${
            disableParallax ? '' : 'will-change-transform'
          }`}
        >
          {/* Top Metadata Strip */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: LUXURY_EASE }}
            className="flex flex-wrap items-center justify-between gap-4 text-[11px] sm:text-xs font-sans uppercase tracking-[0.16em] opacity-85 mb-6 sm:mb-7"
          >
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#e3c383] shrink-0" />
              <span>Premium Pure Residential Community</span>
            </span>
            <span className="hidden md:inline-flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#e3c383] shrink-0" />
              <span>Vaishnodevi Circle · Ahmedabad</span>
            </span>
          </motion.div>

          {/* Pulsing Ready-to-Move Kicker */}
          <motion.span
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.16, ease: LUXURY_EASE }}
            className="inline-flex items-center gap-2.5 border border-white/30 bg-[#22233b]/55 backdrop-blur-md rounded-full px-4 py-2 text-[11px] sm:text-xs font-sans font-semibold uppercase tracking-[0.12em]"
          >
            <span className="w-2 h-2 rounded-full bg-[#6fd39a] animate-pulse shrink-0 shadow-[0_0_0_4px_rgba(111,211,154,0.22)]" />
            <span>Ready to move · 3 BHK King Size Homes</span>
          </motion.span>

          {/* Headline + Copy + Right-Side 3D Gold Offer Sticker */}
          <div className="relative">
            {/* Reference Cormorant Garamond Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.24, ease: LUXURY_EASE }}
              className="font-serif font-semibold text-[clamp(44px,7.2vw,104px)] leading-[0.95] text-white mt-6 mb-5 max-w-[980px] tracking-[-0.01em]"
            >
              Ready. Pure residential.
              <br />
              At <em className="italic text-[#e3c383] font-medium">Vaishnodevi Circle.</em>
            </motion.h1>

            {/* Hero Copy & Primary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.34, ease: LUXURY_EASE }}
              className="lg:max-w-[560px]"
            >
              <p className="font-serif italic text-[clamp(19px,1.8vw,24px)] leading-[1.45] max-w-[560px] mb-7 text-[#e6eaf6]">
                &ldquo;{PROJECT_INFO.supportingMessage}&rdquo;
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2.5 px-[26px] py-[15px] rounded-full border border-[#c49a52] bg-[#c49a52] hover:bg-[#9e7839] hover:border-[#9e7839] text-white text-[13px] font-semibold tracking-[0.06em] transition-all hover:-translate-y-0.5 cursor-pointer group shadow-md"
                >
                  <span>Book Site Visit</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>

                <Link
                  href="/highlights"
                  className="inline-flex items-center justify-center gap-2.5 px-[26px] py-[15px] rounded-full border border-white/80 bg-[#22233b]/35 hover:bg-white hover:text-[#181a2f] hover:border-white text-white text-[13px] font-semibold tracking-[0.06em] transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <span>Explore Project</span>
                </Link>

                <button
                  type="button"
                  onClick={() => handleOpenBrochure?.()}
                  className="inline-flex items-center justify-center gap-2.5 px-[26px] py-[15px] rounded-full border border-white/80 bg-[#22233b]/35 hover:bg-white hover:text-[#181a2f] hover:border-white text-white text-[13px] font-semibold tracking-[0.06em] transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <span>Brochure</span>
                </button>
              </div>
            </motion.div>

            {/* Desktop Exact Marked Position: Urvashi + 3D Pop-Out Gold Offer Sticker (hug right edge on wide screens) */}
            <div
              className="hidden lg:block absolute -bottom-14 z-20"
              style={{
                right: 'max(-170px, min(0px, calc((1200px - 100vw) / 2 + 24px)))',
              }}
            >
              <HeroGoldOfferSticker onOpenOfferVideo={handleOpenOfferVideo} />
            </div>

            {/* Mobile & Tablet Placement (anchored flush onto the stats hairline) */}
            <div className="lg:hidden mt-8 flex justify-center pl-12 sm:pl-16">
              <HeroGoldOfferSticker onOpenOfferVideo={handleOpenOfferVideo} />
            </div>
          </div>

          {/* 4-Column Hairline Stats Footer inside Hero */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.45, ease: LUXURY_EASE }}
            className="grid grid-cols-2 md:grid-cols-4 mt-0 lg:mt-14 border-t border-white/20"
          >
            <div className="pt-6 pb-2 pr-4">
              <strong className="block font-serif text-[clamp(32px,3.6vw,48px)] font-semibold leading-none text-white">
                <AnimatedCounter value="3" />
                <sup className="text-[0.45em] text-[#e3c383] ml-1">BHK</sup>
              </strong>
              <span className="text-[11px] sm:text-xs font-sans uppercase tracking-[0.12em] text-[#cdd3e4] block mt-1.5">
                King Size Homes (260 Sq. Yd.)
              </span>
            </div>

            <div className="pt-6 pb-2 pl-6 pr-4 border-l border-white/20">
              <strong className="block font-serif text-[clamp(32px,3.6vw,48px)] font-semibold leading-none text-white">
                <AnimatedCounter value="3" />
                <sup className="text-[0.45em] text-[#e3c383] ml-1">Master</sup>
              </strong>
              <span className="text-[11px] sm:text-xs font-sans uppercase tracking-[0.12em] text-[#cdd3e4] block mt-1.5">
                Master Bedrooms
              </span>
            </div>

            <div className="pt-6 pb-2 pr-4 md:pl-6 border-t md:border-t-0 md:border-l border-white/20">
              <strong className="block font-serif text-[clamp(32px,3.6vw,48px)] font-semibold leading-none text-white">
                <AnimatedCounter value="108" />
                <sup className="text-[0.45em] text-[#e3c383] ml-1">Units</sup>
              </strong>
              <span className="text-[11px] sm:text-xs font-sans uppercase tracking-[0.12em] text-[#cdd3e4] block mt-1.5">
                Only 2 Towers
              </span>
            </div>

            <div className="pt-6 pb-2 pl-6 border-t md:border-t-0 border-l border-white/20">
              <strong className="block font-serif text-[clamp(32px,3.6vw,48px)] font-semibold leading-none text-white">
                <AnimatedCounter value="100" />
                <sup className="text-[0.45em] text-[#e3c383] ml-1">%</sup>
              </strong>
              <span className="text-[11px] sm:text-xs font-sans uppercase tracking-[0.12em] text-[#cdd3e4] block mt-1.5">
                Pure Residential
              </span>
            </div>
          </motion.div>
        </motion.div>

        {/* Scroll Cue Hairline */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute z-[2] left-1/2 bottom-5 -translate-x-1/2 w-px h-11 bg-white/25 overflow-hidden"
        >
          <span className="block w-full h-1/2 bg-[#e3c383] animate-bounce" />
        </div>
      </section>

      {/* Brochure Navy & Gold Marquee Strip */}
      <div className="w-full bg-[#22233b] text-[#f3f5fa] border-y border-[#323557] overflow-hidden py-[18px] whitespace-nowrap" aria-hidden="true">
        <div className="animate-marquee font-serif text-[22px] sm:text-[24px] italic">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} className="inline-flex items-center gap-12 mx-6">
              <span>{item}</span>
              <span className="not-italic text-sm text-[#c49a52]">✦</span>
            </span>
          ))}
        </div>
      </div>
    </>
  );
};

export default Hero;
