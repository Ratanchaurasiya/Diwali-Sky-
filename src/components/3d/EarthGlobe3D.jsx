import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Loader2, Globe, MapPin } from 'lucide-react';
import { PROJECT_INFO } from '../../data/diwaliSkyzData';

// DIWALI SKYZ, Vaishnodevi Circle, Ahmedabad coordinates
const TARGET_LAT = 23.1335;
const TARGET_LON = 72.5415;

function latLonToVector3(lat, lon, radius) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return new THREE.Vector3(x, y, z);
}

export default function EarthGlobe3D() {
  const mountRef = useRef(null);
  const pinOverlayRef = useRef(null);

  const [isLoading, setIsLoading] = useState(true);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    let frameId = null;
    let isDisposed = false;
    let isVisible = true;
    let loadedTexture = null;

    try {
      const width = container.clientWidth || 560;
      const height = container.clientHeight || 460;
      const isCompactViewport = window.innerWidth < 768;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, isCompactViewport ? 1.5 : 2);

      const scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
      const BASE_CAMERA_Z = 3.08;
      const updateCameraFraming = (w, h) => {
        const aspect = w / Math.max(h, 1);
        camera.aspect = aspect;
        // Pull camera back on portrait/narrow viewports so the full sphere + halo fit horizontally with star margin
        camera.position.z =
          aspect < 1.08 ? BASE_CAMERA_Z * (1.08 / Math.max(aspect, 0.5)) : BASE_CAMERA_Z;
        camera.position.y = 0;
        camera.updateProjectionMatrix();
      };
      updateCameraFraming(width, height);

      renderer = new THREE.WebGLRenderer({ antialias: !isCompactViewport, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      container.appendChild(renderer.domElement);

      const ambientLight = new THREE.AmbientLight(0xdce8ff, 1.4);
      scene.add(ambientLight);

      const sunLight = new THREE.DirectionalLight(0xfff5e4, 1.75);
      sunLight.position.set(4, 2.5, 4);
      scene.add(sunLight);

      const rimLight = new THREE.DirectionalLight(0x6fb4ff, 0.55);
      rimLight.position.set(-4, -1.5, -2);
      scene.add(rimLight);

      // Multi-depth twinkling starfield rendered via lightweight GPU shaders
      const createTwinklingStarLayer = ({
        count,
        spreadX,
        spreadY,
        zMin,
        zMax,
        sizeRange,
        speedRange,
        alphaRange,
        palette,
      }) => {
        const positions = new Float32Array(count * 3);
        const sizes = new Float32Array(count);
        const phases = new Float32Array(count);
        const speeds = new Float32Array(count);
        const minAlphas = new Float32Array(count);
        const maxAlphas = new Float32Array(count);
        const colors = new Float32Array(count * 3);
        const tempColor = new THREE.Color();

        for (let i = 0; i < count; i++) {
          positions[i * 3] = (Math.random() - 0.5) * spreadX;
          positions[i * 3 + 1] = (Math.random() - 0.5) * spreadY;
          positions[i * 3 + 2] = zMin + Math.random() * (zMax - zMin);

          sizes[i] = sizeRange[0] + Math.random() * (sizeRange[1] - sizeRange[0]);
          phases[i] = Math.random() * Math.PI * 2;
          speeds[i] = speedRange[0] + Math.random() * (speedRange[1] - speedRange[0]);

          const peakAlpha =
            alphaRange[0] + (alphaRange[1] - alphaRange[0]) * (0.45 + Math.random() * 0.55);
          minAlphas[i] = alphaRange[0] * (0.35 + Math.random() * 0.65);
          maxAlphas[i] = peakAlpha;

          tempColor.setHex(palette[Math.floor(Math.random() * palette.length)]);
          colors[i * 3] = tempColor.r;
          colors[i * 3 + 1] = tempColor.g;
          colors[i * 3 + 2] = tempColor.b;
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
        geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
        geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
        geometry.setAttribute('aMinAlpha', new THREE.BufferAttribute(minAlphas, 1));
        geometry.setAttribute('aMaxAlpha', new THREE.BufferAttribute(maxAlphas, 1));
        geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

        const material = new THREE.ShaderMaterial({
          uniforms: {
            uTime: { value: 0 },
            uPixelRatio: { value: pixelRatio },
          },
          vertexShader: `
            attribute float aSize;
            attribute float aPhase;
            attribute float aSpeed;
            attribute float aMinAlpha;
            attribute float aMaxAlpha;
            attribute vec3 aColor;
            uniform float uTime;
            uniform float uPixelRatio;
            varying float vAlpha;
            varying float vTwinkle;
            varying vec3 vColor;
            void main() {
              float wave = 0.5 + 0.5 * sin(uTime * aSpeed + aPhase);
              float smoothWave = wave * wave * (3.0 - 2.0 * wave);
              vTwinkle = smoothWave;
              vAlpha = mix(aMinAlpha, aMaxAlpha, smoothWave);
              vColor = aColor;
              vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
              float sizePulse = mix(0.82, 1.24, smoothWave);
              gl_PointSize = aSize * sizePulse * uPixelRatio * (5.5 / max(-mvPosition.z, 1.0));
              gl_Position = projectionMatrix * mvPosition;
            }
          `,
          fragmentShader: `
            varying float vAlpha;
            varying float vTwinkle;
            varying vec3 vColor;
            void main() {
              vec2 uv = gl_PointCoord - vec2(0.5);
              float dist = length(uv);
              if (dist > 0.5) discard;
              float glow = smoothstep(0.5, 0.04, dist);
              float core = smoothstep(0.24, 0.0, dist);
              // Subtle 4-ray starlight glint that brightens near twinkle peaks
              float glint = (exp(-abs(uv.x) * 16.0) * exp(-abs(uv.y) * 5.0) +
                exp(-abs(uv.y) * 16.0) * exp(-abs(uv.x) * 5.0)) * 0.42 * vTwinkle;
              float strength = glow * 0.55 + core * 0.9 + glint;
              gl_FragColor = vec4(vColor, min(1.0, strength * vAlpha));
            }
          `,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });

        const points = new THREE.Points(geometry, material);
        scene.add(points);
        return { geometry, material };
      };

      const foregroundStars = createTwinklingStarLayer({
        count: isCompactViewport ? 140 : 240,
        spreadX: 11.5,
        spreadY: 8.2,
        zMin: -6.2,
        zMax: -2.4,
        sizeRange: [7.0, 15.5],
        speedRange: [0.85, 2.75],
        alphaRange: [0.16, 1.0],
        palette: [0xf7f9ff, 0xcbe0ff, 0xffebc7, 0xe0ebff],
      });

      const distantStars = createTwinklingStarLayer({
        count: isCompactViewport ? 180 : 300,
        spreadX: 16.5,
        spreadY: 11.5,
        zMin: -12.0,
        zMax: -6.3,
        sizeRange: [3.8, 8.5],
        speedRange: [0.35, 1.25],
        alphaRange: [0.1, 0.65],
        palette: [0xa6bee2, 0xc3d5f2, 0xe4eeff],
      });

      const globeGroup = new THREE.Group();
      const RADIUS = 0.885;

      // Orient India (lon 72.54E) directly facing camera (+Z) initially
      const pinVec = latLonToVector3(TARGET_LAT, TARGET_LON, RADIUS);
      const initialYaw = Math.atan2(pinVec.x, pinVec.z);
      globeGroup.rotation.y = -initialYaw;
      globeGroup.rotation.x = 0.25;
      scene.add(globeGroup);

      // Earth mesh
      const earthGeo = new THREE.SphereGeometry(RADIUS, 64, 64);
      const earthMat = new THREE.MeshPhongMaterial({
        color: 0xffffff,
        specular: new THREE.Color(0x2a4566),
        shininess: 14,
      });
      const earthMesh = new THREE.Mesh(earthGeo, earthMat);
      globeGroup.add(earthMesh);

      // Atmospheric halo
      const atmoGeo = new THREE.SphereGeometry(RADIUS * 1.045, 64, 64);
      const atmoMat = new THREE.MeshBasicMaterial({
        color: 0x6ba7d6,
        transparent: true,
        opacity: 0.15,
        side: THREE.BackSide,
      });
      scene.add(new THREE.Mesh(atmoGeo, atmoMat));

      // Glowing Ahmedabad location marker anchored to globe surface
      const markerGroup = new THREE.Group();
      const surfacePos = latLonToVector3(TARGET_LAT, TARGET_LON, RADIUS * 1.015);
      markerGroup.position.copy(surfacePos);
      markerGroup.lookAt(surfacePos.clone().multiplyScalar(2));

      const outerRingGeo = new THREE.CircleGeometry(0.088, 32);
      const outerRingMat = new THREE.MeshBasicMaterial({
        color: 0xf4fbff,
        transparent: true,
        opacity: 0.94,
        side: THREE.DoubleSide,
      });
      markerGroup.add(new THREE.Mesh(outerRingGeo, outerRingMat));

      const pulseRingGeo = new THREE.RingGeometry(0.082, 0.135, 32);
      const pulseRingMat = new THREE.MeshBasicMaterial({
        color: 0x9be2ff,
        transparent: true,
        opacity: 0.6,
        side: THREE.DoubleSide,
      });
      const pulseRing = new THREE.Mesh(pulseRingGeo, pulseRingMat);
      markerGroup.add(pulseRing);

      const coreGeo = new THREE.CircleGeometry(0.046, 32);
      const coreMat = new THREE.MeshBasicMaterial({
        color: 0xe68438,
        side: THREE.DoubleSide,
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      coreMesh.position.z = 0.002;
      markerGroup.add(coreMesh);

      globeGroup.add(markerGroup);

      // Load local high-res satellite texture
      const loader = new THREE.TextureLoader();
      loader.load(
        '/images/earth-globe.webp',
        (texture) => {
          if (isDisposed) {
            texture.dispose();
            return;
          }
          loadedTexture = texture;
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
          earthMat.map = texture;
          earthMat.needsUpdate = true;
          setIsLoading(false);
        },
        undefined,
        () => {
          if (!isDisposed) setIsLoading(false);
        }
      );

      // Pointer drag-to-rotate support
      let isDragging = false;
      let lastX = 0;
      let lastY = 0;

      const onPointerDown = (e) => {
        isDragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        container.style.cursor = 'grabbing';
      };

      const onPointerMove = (e) => {
        if (!isDragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        globeGroup.rotation.y += dx * 0.006;
        globeGroup.rotation.x = Math.max(-0.85, Math.min(0.85, globeGroup.rotation.x + dy * 0.005));
      };

      const onPointerUp = () => {
        isDragging = false;
        container.style.cursor = 'grab';
      };

      container.style.cursor = 'grab';
      container.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);

      const resizeObserver = new ResizeObserver(() => {
        if (!container || isDisposed) return;
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (w > 0 && h > 0) {
          updateCameraFraming(w, h);
          renderer.setSize(w, h);
        }
      });
      resizeObserver.observe(container);

      const clock = new THREE.Clock();
      const worldPos = new THREE.Vector3();
      const globeCenter = new THREE.Vector3(0, 0, 0);
      const normalVec = new THREE.Vector3();
      const toCamVec = new THREE.Vector3();
      const projected = new THREE.Vector3();

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

      const shouldRun = () => !isDisposed && isVisible && !document.hidden;

      const startLoop = () => {
        if (frameId === null && shouldRun()) {
          frameId = requestAnimationFrame(animate);
        }
      };

      const stopLoop = () => {
        if (frameId !== null) {
          cancelAnimationFrame(frameId);
          frameId = null;
        }
      };

      const animate = () => {
        frameId = null;
        if (!shouldRun()) return;
        frameId = requestAnimationFrame(animate);
        const elapsed = clock.getElapsedTime();

        if (!isDragging) {
          globeGroup.rotation.y += 0.0011;
        }

        if (!prefersReducedMotion) {
          foregroundStars.material.uniforms.uTime.value = elapsed;
          distantStars.material.uniforms.uTime.value = elapsed;
        }

        const pulse = 1 + Math.sin(elapsed * 3.2) * 0.2;
        pulseRing.scale.set(pulse, pulse, 1);
        pulseRingMat.opacity = 0.68 - Math.sin(elapsed * 3.2) * 0.25;

        renderer.render(scene, camera);

        // Project 3D Ahmedabad marker to 2D overlay button coordinates
        const pinEl = pinOverlayRef.current;
        if (pinEl) {
          markerGroup.getWorldPosition(worldPos);
          normalVec.subVectors(worldPos, globeCenter).normalize();
          toCamVec.subVectors(camera.position, worldPos).normalize();
          const facingCamera = normalVec.dot(toCamVec);

          if (facingCamera > 0.08) {
            projected.copy(worldPos).project(camera);
            const w = container.clientWidth || 1;
            const h = container.clientHeight || 1;
            const screenX = (projected.x * 0.5 + 0.5) * w;
            const screenY = (-projected.y * 0.5 + 0.5) * h;
            pinEl.style.opacity = '1';
            pinEl.style.pointerEvents = 'auto';
            pinEl.style.transform = `translate3d(${screenX}px, ${screenY}px, 0) translate(-50%, -50%)`;
          } else {
            pinEl.style.opacity = '0';
            pinEl.style.pointerEvents = 'none';
          }
        }
      };

      const handleVisibilityChange = () => {
        if (shouldRun()) startLoop();
        else stopLoop();
      };
      document.addEventListener('visibilitychange', handleVisibilityChange);

      let intersectionObserver = null;
      if (typeof IntersectionObserver !== 'undefined') {
        intersectionObserver = new IntersectionObserver(
          (entries) => {
            isVisible = Boolean(entries[0]?.isIntersecting);
            if (shouldRun()) startLoop();
            else stopLoop();
          },
          { threshold: 0.05 }
        );
        intersectionObserver.observe(container);
      }

      startLoop();

      return () => {
        isDisposed = true;
        stopLoop();
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        intersectionObserver?.disconnect();
        resizeObserver.disconnect();
        container.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        loadedTexture?.dispose();
        earthGeo.dispose();
        earthMat.dispose();
        atmoGeo.dispose();
        atmoMat.dispose();
        foregroundStars.geometry.dispose();
        foregroundStars.material.dispose();
        distantStars.geometry.dispose();
        distantStars.material.dispose();
        outerRingGeo.dispose();
        outerRingMat.dispose();
        pulseRingGeo.dispose();
        pulseRingMat.dispose();
        coreGeo.dispose();
        coreMat.dispose();
        if (renderer) {
          renderer.dispose();
          if (renderer.domElement && renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
        }
      };
    } catch {
      setWebglError(true);
      setIsLoading(false);
      return undefined;
    }
  }, []);

  if (webglError) {
    return (
      <div className="w-full h-full bg-[#070D18] flex flex-col items-center justify-center text-center p-6 text-[#E6D5B8] space-y-3">
        <Globe className="w-8 h-8 text-[#B69B65]" />
        <p className="text-xs font-semibold">DIWALI SKYZ • Vaishnodevi Circle, Ahmedabad (23.13°N, 72.54°E)</p>
        <a
          href={PROJECT_INFO.media.googleMapsShortUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 bg-[#B69B65] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
        >
          Open in Google Maps
        </a>
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-full overflow-hidden select-none"
      style={{
        background: 'radial-gradient(circle at 50% 48%, #0E1F36 0%, #070E1A 65%, #040811 100%)',
      }}
    >
      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 z-10 text-[#CBD9F0] pointer-events-none">
          <Loader2 className="w-6 h-6 text-[#B69B65] animate-spin" />
          <span className="text-[11px] uppercase tracking-widest">Loading 3D Earth...</span>
        </div>
      )}

      {/* Three.js Canvas Mount */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Projected Clickable Circular Pin (text-free) opening DIWALI SKYZ directly in Google Maps */}
      <a
        ref={pinOverlayRef}
        href={PROJECT_INFO.media.googleMapsShortUrl}
        target="_blank"
        rel="noopener noreferrer"
        onPointerDown={(e) => e.stopPropagation()}
        aria-label="Open DIWALI SKYZ location directly in Google Maps"
        title="Click to open DIWALI SKYZ in Google Maps"
        style={{ opacity: 0, pointerEvents: 'none' }}
        className="absolute top-0 left-0 z-20 group flex items-center justify-center cursor-pointer focus:outline-none"
      >
        <span className="relative flex h-11 w-11 items-center justify-center rounded-full">
          <span className="absolute inline-flex h-full w-full rounded-full bg-[#9be2ff]/40 animate-ping" />
          <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-white/95 shadow-lg border border-[#E68438]/60 group-hover:scale-125 transition-transform">
            <MapPin className="w-3.5 h-3.5 text-[#E68438] fill-[#E68438]" />
          </span>
        </span>
      </a>
    </div>
  );
}
