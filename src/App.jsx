import React, { useState, useEffect, useRef, useCallback, Suspense, lazy } from 'react';
import { MotionConfig } from 'framer-motion';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Interactive3DBackground from './components/3d/Interactive3DBackground';
import ScrollProgressBar from './components/ScrollProgressBar';
import PageLoader from './components/PageLoader';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import MobileBottomBar from './components/MobileBottomBar';
import BackToTop from './components/BackToTop';
import ToastNotification from './components/ToastNotification';
import BrochureModal from './components/BrochureModal';
import GoldOfferModal from './components/GoldOfferModal';
import ErrorBoundary from './components/ErrorBoundary';

const HomePage = lazy(() => import('./pages/HomePage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const FloorPlansPage = lazy(() => import('./pages/FloorPlansPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const SCROLL_STORAGE_KEY = 'diwali_skyz_scroll_state_v1';

const ROUTE_META = {
  '/': {
    title: 'DIWALI SKYZ | 3 BHK Ready-to-Move Homes at Vaishnodevi Circle, Ahmedabad',
    description:
      'DIWALI SKYZ at Vaishnodevi Circle, Ahmedabad — Ready-to-Move 3 BHK King Size Homes with 3 master bedrooms, 260 Sq. Yd. layouts, 80 Ft. open space between 2 towers, and 108 pure residential units.',
    robots: 'index, follow',
  },
  '/about': {
    title: 'About DIWALI SKYZ | Pure Residential 3 BHK at Vaishnodevi Circle, Ahmedabad',
    description:
      'Discover DIWALI SKYZ by Advaitya Projects: 108 pure residential 3 BHK apartments in 2 towers with 80 Ft. open space and Gujarat RERA registration at Vaishnodevi Circle.',
    robots: 'index, follow',
  },
  '/gallery': {
    title: 'Project Gallery & Videos | DIWALI SKYZ — Vaishnodevi Circle, Ahmedabad',
    description:
      'View DIWALI SKYZ architecture, 3 BHK sample house interiors, aerial drone video, and landscaped open space photography at Vaishnodevi Circle, Ahmedabad.',
    robots: 'index, follow',
  },
  '/floor-plans': {
    title: 'Floor Plans & Apartment Details | DIWALI SKYZ — 3 BHK 260 Sq. Yd.',
    description:
      'Explore DIWALI SKYZ 3 BHK King Size (260 Sq. Yd.) typical floor plans, corner apartment dimensions, 3 master bedrooms, and extra-large balcony specifications.',
    robots: 'index, follow',
  },
  '/contact': {
    title: 'Book a Site Visit | DIWALI SKYZ — Vaishnodevi Circle, Ahmedabad',
    description:
      'Schedule your DIWALI SKYZ site visit beside Tragad Underpass, Vaishnodevi Circle, Ahmedabad. Call or WhatsApp +91 999 8 409 309 daily 10 AM – 7 PM.',
    robots: 'index, follow',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | DIWALI SKYZ — Vaishnodevi Circle, Ahmedabad',
    description:
      'Review how DIWALI SKYZ protects your personal enquiry details, brochure access requests, and site visit scheduling information.',
    robots: 'index, follow',
  },
  '/terms-and-conditions': {
    title: 'Terms & Conditions | DIWALI SKYZ — Vaishnodevi Circle, Ahmedabad',
    description:
      'Terms of use, RERA disclosures, brochure disclaimers, and site inspection guidelines for the official DIWALI SKYZ website.',
    robots: 'index, follow',
  },
};

function upsertMetaTag(attrName, attrValue, content) {
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function normalizePath(rawPath = '/') {
  const pathOnly = String(rawPath).split('?')[0].split('#')[0].trim();
  if (!pathOnly || pathOnly === '/') return '/';
  const withoutTrailing = pathOnly.replace(/\/+$/, '').toLowerCase();
  if (!withoutTrailing || withoutTrailing === '/overview' || withoutTrailing === '/home' || withoutTrailing === '/index.html') {
    return '/';
  }
  return withoutTrailing;
}

function getCurrentLocationKey() {
  if (typeof window === 'undefined') return '/';
  return `${normalizePath(window.location.pathname)}${window.location.search || ''}${window.location.hash || ''}`;
}

function isReloadNavigation() {
  if (typeof window === 'undefined' || typeof performance === 'undefined') return false;
  const navEntries = performance.getEntriesByType?.('navigation');
  if (navEntries && navEntries.length > 0) {
    return navEntries[0].type === 'reload';
  }
  return performance.navigation?.type === 1;
}

function RouteScrollHandler({ currentPath, navTick, pendingHashRef, pendingScrollModeRef }) {
  useEffect(() => {
    const targetHash = pendingHashRef.current || window.location.hash || '';
    const scrollMode = pendingScrollModeRef.current;

    if (scrollMode === 'restore') {
      pendingScrollModeRef.current = 'none';
      try {
        const saved = JSON.parse(sessionStorage.getItem(SCROLL_STORAGE_KEY) || 'null');
        const currentKey = getCurrentLocationKey();
        if (saved && saved.key === currentKey && Number.isFinite(saved.y) && saved.y > 0) {
          requestAnimationFrame(() => {
            window.scrollTo({ top: saved.y, behavior: 'auto' });
          });
          return undefined;
        }
      } catch {
        // Ignore storage parse issues
      }
    }

    if (targetHash) {
      pendingHashRef.current = '';
      pendingScrollModeRef.current = 'none';
      const id = targetHash.replace(/^#/, '');
      let attempts = 0;
      let timerId = null;

      const tryScrollToHash = () => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: scrollMode === 'smooth' ? 'smooth' : 'auto', block: 'start' });
          return;
        }
        attempts += 1;
        if (attempts < 12) {
          timerId = window.setTimeout(tryScrollToHash, 50);
        }
      };

      requestAnimationFrame(tryScrollToHash);
      return () => {
        if (timerId !== null) window.clearTimeout(timerId);
      };
    }

    if (scrollMode === 'top' || scrollMode === 'instant-top') {
      pendingScrollModeRef.current = 'none';
      if (scrollMode === 'instant-top') {
        window.scrollTo({ top: 0, behavior: 'auto' });
        requestAnimationFrame(() => {
          window.scrollTo({ top: 0, behavior: 'auto' });
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }

    return undefined;
  }, [currentPath, navTick, pendingHashRef, pendingScrollModeRef]);

  return null;
}

function App() {
  const [currentPath, setCurrentPath] = useState(() => normalizePath(window.location.pathname));
  const [navTick, setNavTick] = useState(0);
  const [toast, setToast] = useState(null);
  const [isBrochureOpen, setIsBrochureOpen] = useState(false);
  const [brochureAccess, setBrochureAccess] = useState(null);
  const [isGoldOfferOpen, setIsGoldOfferOpen] = useState(false);

  const pendingHashRef = useRef(window.location.hash || '');
  const pendingScrollModeRef = useRef(
    isReloadNavigation() ? 'restore' : window.location.hash ? 'auto' : 'instant-top'
  );

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  useEffect(() => {
    const persistScroll = () => {
      try {
        sessionStorage.setItem(
          SCROLL_STORAGE_KEY,
          JSON.stringify({ key: getCurrentLocationKey(), y: window.scrollY })
        );
      } catch {
        // Ignore storage quota errors
      }
    };

    let scrollTimer = null;
    const onScroll = () => {
      if (scrollTimer !== null) return;
      scrollTimer = window.setTimeout(() => {
        scrollTimer = null;
        persistScroll();
      }, 200);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', persistScroll);
    window.addEventListener('beforeunload', persistScroll);

    return () => {
      if (scrollTimer !== null) window.clearTimeout(scrollTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', persistScroll);
      window.removeEventListener('beforeunload', persistScroll);
    };
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const nextPath = normalizePath(window.location.pathname);
      pendingHashRef.current = window.location.hash || '';
      pendingScrollModeRef.current = window.location.hash ? 'auto' : 'restore';
      setCurrentPath(nextPath);
      setNavTick((t) => t + 1);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const meta = ROUTE_META[currentPath] || {
      title: 'Page Not Found | DIWALI SKYZ — Vaishnodevi Circle, Ahmedabad',
      description: ROUTE_META['/'].description,
      robots: 'noindex, follow',
    };
    const canonicalPath = ROUTE_META[currentPath] ? currentPath : '/';
    const origin = window.location.origin;
    const canonicalUrl = `${origin}${canonicalPath}`;
    const ogImageUrl = `${origin}/images/hero-twins-day.webp`;

    document.title = meta.title;
    upsertMetaTag('name', 'description', meta.description);
    upsertMetaTag('name', 'robots', meta.robots);
    upsertMetaTag('property', 'og:title', meta.title);
    upsertMetaTag('property', 'og:description', meta.description);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:image', ogImageUrl);
    upsertMetaTag('name', 'twitter:title', meta.title);
    upsertMetaTag('name', 'twitter:description', meta.description);
    upsertMetaTag('name', 'twitter:image', ogImageUrl);
    upsertCanonicalLink(canonicalUrl);
  }, [currentPath]);

  const handleNavigate = useCallback((target) => {
    const url = new URL(target || '/', window.location.origin);
    const nextPath = normalizePath(url.pathname);
    const nextUrl = `${nextPath}${url.search}${url.hash}`;
    const currentFull = `${normalizePath(window.location.pathname)}${window.location.search}${window.location.hash}`;

    if (nextUrl !== currentFull) {
      window.history.pushState({}, '', nextUrl);
    }

    pendingHashRef.current = url.hash || '';
    pendingScrollModeRef.current = url.hash ? 'smooth' : 'top';
    setCurrentPath(nextPath);
    setNavTick((t) => t + 1);
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  const openBrochureModal = useCallback(() => {
    setIsBrochureOpen(true);
  }, []);

  const renderCurrentPage = () => {
    if (currentPath === '/about') {
      return <AboutPage onOpenBrochure={openBrochureModal} />;
    }
    if (currentPath === '/gallery') {
      return <GalleryPage onShowToast={showToast} />;
    }
    if (currentPath === '/floor-plans') {
      return <FloorPlansPage onShowToast={showToast} onOpenBrochure={openBrochureModal} />;
    }
    if (currentPath === '/contact') {
      return <ContactPage onShowToast={showToast} />;
    }
    if (currentPath === '/privacy-policy') {
      return <PrivacyPolicyPage onNavigate={handleNavigate} />;
    }
    if (currentPath === '/terms-and-conditions') {
      return <TermsPage onNavigate={handleNavigate} />;
    }
    if (currentPath === '/') {
      return (
        <HomePage
          onShowToast={showToast}
          onOpenBrochure={openBrochureModal}
          onOpenOfferVideo={() => setIsGoldOfferOpen(true)}
        />
      );
    }
    return <NotFoundPage onNavigate={handleNavigate} />;
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen relative font-sans selection:bg-[#22233b] selection:text-white bg-[#f3f5fa] text-[#181a2f]">
        <ScrollProgressBar />
        <Interactive3DBackground />

        <Navbar currentPath={currentPath} onNavigate={handleNavigate} />

        <main className="relative z-10">
          <ErrorBoundary>
            <Suspense fallback={<PageLoader />}>
              {renderCurrentPage()}
              <RouteScrollHandler
                currentPath={currentPath}
                navTick={navTick}
                pendingHashRef={pendingHashRef}
                pendingScrollModeRef={pendingScrollModeRef}
              />
            </Suspense>
          </ErrorBoundary>
        </main>

        <Footer onNavigate={handleNavigate} onOpenBrochure={openBrochureModal} />

        <FloatingWhatsApp />
        <MobileBottomBar onNavigate={handleNavigate} />
        <BackToTop />

        <BrochureModal
          isOpen={isBrochureOpen}
          onClose={() => setIsBrochureOpen(false)}
          brochureAccess={brochureAccess}
          onUnlock={setBrochureAccess}
          onResetAccess={() => setBrochureAccess(null)}
          onShowToast={showToast}
        />

        <GoldOfferModal
          isOpen={isGoldOfferOpen && !isBrochureOpen}
          onClose={() => setIsGoldOfferOpen(false)}
          onBookVisit={() => handleNavigate('/#site-visit')}
        />

        {toast && (
          <ToastNotification
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </div>
    </MotionConfig>
  );
}

export default App;
