import React, { useState, useEffect, Suspense, lazy } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Interactive3DBackground from './components/3d/Interactive3DBackground';
import ScrollProgressBar from './components/ScrollProgressBar';
import PageLoader from './components/PageLoader';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import MobileBottomBar from './components/MobileBottomBar';
import BackToTop from './components/BackToTop';
import ToastNotification from './components/ToastNotification';

const HomePage = lazy(() => import('./pages/HomePage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const FloorPlansPage = lazy(() => import('./pages/FloorPlansPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));

const ROUTE_TITLES = {
  '/': 'DIWALI SKYZ | Ready-to-Move 3 BHK King Size Homes at Vaishnodevi Circle, Ahmedabad',
  '/about': 'About DIWALI SKYZ | Pure Residential 3 BHK Community — S.P. Ring Road, Ahmedabad',
  '/gallery': 'Project Gallery & Videos | DIWALI SKYZ — Vaishnodevi Circle, Ahmedabad',
  '/floor-plans': 'Floor Plans & Apartment Details | DIWALI SKYZ — 3 BHK 260 Sq. Yd.',
  '/contact': 'Book a Site Visit | DIWALI SKYZ — Vaishnodevi Circle, Ahmedabad',
  '/privacy-policy': 'Privacy Policy | DIWALI SKYZ — Vaishnodevi Circle, Ahmedabad',
  '/terms-and-conditions': 'Terms & Conditions | DIWALI SKYZ — Vaishnodevi Circle, Ahmedabad',
};

function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname || '/');
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    document.title = ROUTE_TITLES[currentPath] || ROUTE_TITLES['/'];
  }, [currentPath]);

  const handleNavigate = (path) => {
    if (path !== currentPath) {
      window.history.pushState({}, '', path);
      setCurrentPath(path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const renderCurrentPage = () => {
    if (currentPath === '/about') {
      return <AboutPage />;
    }
    if (currentPath === '/gallery') {
      return <GalleryPage onShowToast={showToast} />;
    }
    if (currentPath === '/floor-plans') {
      return <FloorPlansPage onShowToast={showToast} />;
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
    return <HomePage onShowToast={showToast} />;
  };

  return (
    <div className="min-h-screen relative font-sans selection:bg-[#B69B65] selection:text-white bg-[#FAF9F6] text-[#171717]">
      <ScrollProgressBar />
      <Interactive3DBackground />

      <Navbar currentPath={currentPath} onNavigate={handleNavigate} />

      <main className="relative z-10">
        <Suspense fallback={<PageLoader />}>
          {renderCurrentPage()}
        </Suspense>
      </main>

      <Footer onNavigate={handleNavigate} />

      <FloatingWhatsApp />
      <MobileBottomBar onNavigate={handleNavigate} />
      <BackToTop />

      {toast && (
        <ToastNotification
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default App;
