import React, { useState, useRef } from 'react';
import { Sun, Moon, Sunset } from 'lucide-react';

export default function Hero3DBuilding() {
  const cardRef = useRef(null);
  const [lightingMode, setLightingMode] = useState('day');
  const [rotate, setRotate] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -3.5;
    const rotateY = ((x - centerX) / centerX) * 3.5;

    setRotate({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setRotate({ x: 0, y: 0 });
  };

  const getLightingStyles = () => {
    switch (lightingMode) {
      case 'sunset':
        return {
          filter: 'brightness(0.95) contrast(1.06) sepia(0.14) saturate(1.15)',
          overlayGradient: 'from-[#171717]/85 via-[#B69B65]/10 to-transparent',
          label: 'Golden Hour Elevation',
        };
      case 'night':
        return {
          filter: 'brightness(0.84) contrast(1.14) saturate(1.06)',
          overlayGradient: 'from-[#171717]/90 via-[#171717]/35 to-transparent',
          label: 'Evening Architectural Perspective',
        };
      case 'day':
      default:
        return {
          filter: 'brightness(1.02) contrast(1.03) saturate(1.04)',
          overlayGradient: 'from-[#171717]/75 via-transparent to-transparent',
          label: 'Daylight Twin-Tower Elevation',
        };
    }
  };

  const currentLighting = getLightingStyles();

  return (
    <div
      className="w-full h-[380px] sm:h-[440px] lg:h-[500px] relative select-none"
      style={{ perspective: '1000px' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div
        ref={cardRef}
        className="w-full h-full relative overflow-hidden border border-[#DEDAD2] bg-white shadow-md transition-all duration-300 ease-out group"
        style={{
          transform: `perspective(1000px) rotateX(${rotate.x}deg) rotateY(${rotate.y}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        <img
          src={lightingMode === 'night' ? '/images/exterior-evening-elevation.webp' : '/images/hero-twins-day.webp'}
          alt="DIWALI SKYZ Twin Residential Towers at Vaishnodevi Circle, Ahmedabad"
          decoding="async"
          fetchPriority="high"
          className="w-full h-full object-cover object-center transition-all duration-700 ease-out"
          style={{ filter: currentLighting.filter }}
        />

        <div
          className={`absolute inset-0 bg-gradient-to-t ${currentLighting.overlayGradient} transition-colors duration-700 pointer-events-none`}
        />

        {/* Top Header Bar: Tag & Lighting Mode Switcher */}
        <div
          className="absolute top-4 left-4 right-4 flex items-center justify-between gap-3 z-20 pointer-events-auto"
          style={{ transform: 'translateZ(25px)' }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#171717]/80 backdrop-blur-sm text-[10px] font-sans font-semibold uppercase tracking-[0.2em] text-white">
            <span className="w-1.5 h-1.5 bg-[#B69B65]" />
            <span>DIWALI SKYZ • 2 TOWERS</span>
          </div>

          <div className="inline-flex items-center bg-white/95 border border-[#DEDAD2] shadow-sm p-0.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightingMode('day');
              }}
              title="Daylight View"
              className={`flex items-center gap-1 px-2.5 py-1 text-[10px] font-sans font-medium tracking-wider transition-colors cursor-pointer ${
                lightingMode === 'day'
                  ? 'bg-[#B69B65] text-white font-semibold'
                  : 'text-[#77736C] hover:text-[#171717]'
              }`}
            >
              <Sun className="w-3 h-3" />
              <span>Day</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightingMode('sunset');
              }}
              title="Dusk View"
              className={`flex items-center gap-1 px-2.5 py-1 text-[10px] font-sans font-medium tracking-wider transition-colors cursor-pointer ${
                lightingMode === 'sunset'
                  ? 'bg-[#B69B65] text-white font-semibold'
                  : 'text-[#77736C] hover:text-[#171717]'
              }`}
            >
              <Sunset className="w-3 h-3" />
              <span>Dusk</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightingMode('night');
              }}
              title="Evening View"
              className={`flex items-center gap-1 px-2.5 py-1 text-[10px] font-sans font-medium tracking-wider transition-colors cursor-pointer ${
                lightingMode === 'night'
                  ? 'bg-[#B69B65] text-white font-semibold'
                  : 'text-[#77736C] hover:text-[#171717]'
              }`}
            >
              <Moon className="w-3 h-3" />
              <span>Night</span>
            </button>
          </div>
        </div>

        {/* Bottom Architectural Caption */}
        <div
          className="absolute bottom-4 left-4 right-4 z-20 pointer-events-none p-4 bg-white/95 border border-[#DEDAD2] shadow-md flex flex-col gap-1"
          style={{ transform: 'translateZ(20px)' }}
        >
          <div className="flex items-center justify-between text-[10px] font-sans font-semibold tracking-[0.2em] text-[#B69B65] uppercase">
            <span>{currentLighting.label}</span>
            <span className="text-[#77736C]">200 Ft. S.P. Ring Road</span>
          </div>
          <p className="text-xs sm:text-sm text-[#171717] font-serif font-semibold tracking-wide">
            80 Ft. Open Space Between Two Towers • 108 Pure Residential 3 BHK Homes
          </p>
        </div>
      </div>
    </div>
  );
}
