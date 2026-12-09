import React, { useState } from 'react';
import { Play, ExternalLink, Film, Home, Sparkles } from 'lucide-react';
import TypewriterTitle from './TypewriterTitle';
import { PROJECT_INFO } from '../data/diwaliSkyzData';

export default function VideoShowcaseSection() {
  const [playProjectVideo, setPlayProjectVideo] = useState(false);
  const [sampleMode, setSampleMode] = useState('local'); // 'local' | 'drive'

  return (
    <section id="videos" className="py-24 relative bg-white border-t border-[#DEDAD2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-20">
        {/* 1. OFFICIAL PROJECT VIDEO SECTION */}
        <div className="space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#DEDAD2] pb-6">
            <div className="space-y-3 max-w-2xl">
              <span className="text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#B69B65] block">
                PROJECT VIDEO PRESENTATION
              </span>
              <TypewriterTitle
                as="h2"
                className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[#171717] tracking-tight block"
              >
                Aerial & Architectural <span className="text-[#B69B65]">Project Film</span>
              </TypewriterTitle>
              <p className="text-sm sm:text-base text-[#5C5852] font-light leading-relaxed">
                Explore the twin-tower architecture, 80 Ft. open central courtyard, and direct 200 Ft. S.P. Ring Road frontage at Vaishnodevi Circle.
              </p>
            </div>

            <a
              href={PROJECT_INFO.media.projectVideoShortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 border border-[#DEDAD2] bg-[#FAF9F6] text-xs font-semibold uppercase tracking-[0.18em] text-[#171717] hover:border-[#B69B65] hover:text-[#B69B65] transition-colors shrink-0"
            >
              <Film className="w-4 h-4 text-[#B69B65]" />
              <span>Open Official Video</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="relative bg-[#171717] border border-[#DEDAD2] overflow-hidden shadow-md aspect-video">
            {!playProjectVideo ? (
              <div className="relative w-full h-full group cursor-pointer" onClick={() => setPlayProjectVideo(true)}>
                <img
                  src="/images/hero-twins-day.webp"
                  alt="DIWALI SKYZ Official Project Video Preview"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center opacity-85 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/90 via-[#171717]/30 to-[#171717]/40" />

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 space-y-4">
                  <button
                    type="button"
                    onClick={() => setPlayProjectVideo(true)}
                    aria-label="Play DIWALI SKYZ Project Video"
                    className="w-20 h-20 rounded-full bg-[#B69B65] hover:bg-[#A38854] text-white flex items-center justify-center shadow-2xl transition-transform duration-300 group-hover:scale-110 cursor-pointer"
                  >
                    <Play className="w-8 h-8 ml-1 fill-current" />
                  </button>
                  <div className="space-y-1">
                    <span className="text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#E6D5B8] block">
                      OFFICIAL DRONE & PROJECT PRESENTATION
                    </span>
                    <p className="text-lg sm:text-2xl font-serif font-semibold text-white">
                      Watch DIWALI SKYZ Project Video
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <iframe
                title="DIWALI SKYZ Official Project Video"
                src={PROJECT_INFO.media.projectVideoEmbedUrl}
                className="w-full h-full border-0"
                allow="autoplay; fullscreen"
                allowFullScreen
              />
            )}
          </div>
        </div>

        {/* 2. DEDICATED SAMPLE HOUSE VIDEO SECTION */}
        <div id="sample-house" className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pt-10 border-t border-[#DEDAD2]">
          {/* Left: Interior Copy & Highlights */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-[11px] font-sans font-bold uppercase tracking-[0.25em] text-[#B69B65]">
                <Home className="w-4 h-4" />
                <span>SAMPLE APARTMENT WALKTHROUGH</span>
              </div>
              <h3 className="text-3xl sm:text-4xl font-serif font-bold text-[#171717] tracking-tight">
                Step Inside the <span className="text-[#B69B65]">3 BHK Sample House</span>
              </h3>
              <p className="text-sm sm:text-base text-[#5C5852] font-light leading-relaxed">
                Tour the actual ready 3 BHK King Size sample residence to experience the 11&apos;-0&quot; × 20&apos;-0&quot; living lounge, three master bedrooms, spacious kitchen, and sunlit balcony in real scale.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="relative overflow-hidden border border-[#DEDAD2] bg-[#FAF9F6] h-40">
                <img
                  src="/images/interior-master-bedroom.webp"
                  alt="DIWALI SKYZ Master Bedroom Interior"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="relative overflow-hidden border border-[#DEDAD2] bg-[#FAF9F6] h-40">
                <img
                  src="/images/interior-living-dining.webp"
                  alt="DIWALI SKYZ Living and Dining Room Interior"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>

            <div className="p-4 bg-[#FAF9F6] border border-[#DEDAD2] flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-xs text-[#3D3A35]">
                <Sparkles className="w-4 h-4 text-[#B69B65] shrink-0" />
                <span>Ready-to-Move sample flat open daily for guided family visits.</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#site-visit"
                className="px-6 py-3.5 bg-[#B69B65] text-white text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#A38854] transition-colors"
              >
                Schedule Sample Flat Visit
              </a>
              <a
                href={PROJECT_INFO.media.sampleHouseShortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3.5 border border-[#DEDAD2] bg-white text-xs font-semibold uppercase tracking-[0.18em] text-[#171717] hover:border-[#B69B65] hover:text-[#B69B65] transition-colors"
              >
                <span>Open Video Link</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Right: Portrait Responsive Sample House Video Player */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <div className="w-full max-w-[360px] bg-[#171717] border border-[#DEDAD2] shadow-lg overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 bg-[#171717] border-b border-[#2E2E2E] text-[10px] font-sans uppercase tracking-[0.18em] text-[#E6D5B8]">
                <span>3 BHK Sample House Tour</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSampleMode('local')}
                    className={`px-2 py-0.5 cursor-pointer transition-colors ${
                      sampleMode === 'local' ? 'bg-[#B69B65] text-white' : 'text-[#A39F97] hover:text-white'
                    }`}
                  >
                    HD Player
                  </button>
                  <button
                    type="button"
                    onClick={() => setSampleMode('drive')}
                    className={`px-2 py-0.5 cursor-pointer transition-colors ${
                      sampleMode === 'drive' ? 'bg-[#B69B65] text-white' : 'text-[#A39F97] hover:text-white'
                    }`}
                  >
                    Drive Stream
                  </button>
                </div>
              </div>

              <div className="aspect-[9/16] bg-black relative">
                {sampleMode === 'local' ? (
                  <video
                    controls
                    playsInline
                    preload="metadata"
                    poster="/images/interior-master-bedroom.webp"
                    className="w-full h-full object-contain bg-black"
                  >
                    <source src={PROJECT_INFO.media.sampleHouseLocalUrl} type="video/mp4" />
                    Your browser does not support HTML5 video playback.
                  </video>
                ) : (
                  <iframe
                    title="DIWALI SKYZ Sample House Video"
                    src={PROJECT_INFO.media.sampleHouseEmbedUrl}
                    className="w-full h-full border-0"
                    allow="autoplay; fullscreen"
                    allowFullScreen
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
