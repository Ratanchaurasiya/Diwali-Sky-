import React, { Suspense, lazy, useCallback, useMemo, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Interactive3DBackground from '../components/3d/Interactive3DBackground';
import ScrollProgressBar from '../components/common/ScrollProgressBar';
import PageLoader from '../components/common/PageLoader';
import FloatingWhatsApp from '../components/common/FloatingWhatsApp';
import MobileBottomBar from '../components/common/MobileBottomBar';
import BackToTop from '../components/common/BackToTop';
import ToastNotification from '../components/common/ToastNotification';
import ErrorBoundary from '../components/common/ErrorBoundary';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useScrollToTop } from '../hooks/useScrollToTop';

const BrochureModal = lazy(() => import('../components/modals/BrochureModal'));
const GoldOfferModal = lazy(() => import('../components/modals/GoldOfferModal'));

export default function MainLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const [toast, setToast] = useState(null);
  const [isBrochureOpen, setIsBrochureOpen] = useState(false);
  const [brochureAccess, setBrochureAccess] = useState(null);
  const [isGoldOfferOpen, setIsGoldOfferOpen] = useState(false);

  useDocumentMeta(pathname);
  useScrollToTop();

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  const hideToast = useCallback(() => {
    setToast(null);
  }, []);

  const openBrochureModal = useCallback(() => {
    setIsBrochureOpen(true);
  }, []);

  const closeBrochureModal = useCallback(() => {
    setIsBrochureOpen(false);
  }, []);

  const resetBrochureAccess = useCallback(() => {
    setBrochureAccess(null);
  }, []);

  const openOfferVideo = useCallback(() => {
    setIsGoldOfferOpen(true);
  }, []);

  const closeOfferVideo = useCallback(() => {
    setIsGoldOfferOpen(false);
  }, []);

  const handleBookFromOffer = useCallback(() => {
    navigate('/contact');
  }, [navigate]);

  const outletContext = useMemo(
    () => ({
      onShowToast: showToast,
      onOpenBrochure: openBrochureModal,
      onOpenOfferVideo: openOfferVideo,
    }),
    [showToast, openBrochureModal, openOfferVideo]
  );

  return (
    <div className="min-h-screen flex flex-col relative font-sans selection:bg-[#22233b] selection:text-white bg-[#f3f5fa] text-[#181a2f]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[250] focus:px-4 focus:py-2.5 focus:rounded-full focus:bg-[#22233b] focus:text-white focus:ring-2 focus:ring-[#c49a52] focus:outline-none text-xs font-semibold uppercase tracking-wider shadow-lg"
      >
        Skip to main content
      </a>
      <ScrollProgressBar />
      <Interactive3DBackground />

      <Navbar />

      <main id="main-content" tabIndex={-1} className="relative z-10 flex-1 focus:outline-none">
        <ErrorBoundary>
          <Suspense fallback={<PageLoader />}>
            <Outlet context={outletContext} />
          </Suspense>
        </ErrorBoundary>
      </main>

      <Footer onOpenBrochure={openBrochureModal} />

      <FloatingWhatsApp />
      <MobileBottomBar />
      <BackToTop />

      {isBrochureOpen && (
        <Suspense fallback={null}>
          <BrochureModal
            isOpen={isBrochureOpen}
            onClose={closeBrochureModal}
            brochureAccess={brochureAccess}
            onUnlock={setBrochureAccess}
            onResetAccess={resetBrochureAccess}
            onShowToast={showToast}
          />
        </Suspense>
      )}

      {isGoldOfferOpen && !isBrochureOpen && (
        <Suspense fallback={null}>
          <GoldOfferModal
            isOpen={isGoldOfferOpen && !isBrochureOpen}
            onClose={closeOfferVideo}
            onBookVisit={handleBookFromOffer}
          />
        </Suspense>
      )}

      {toast && (
        <ToastNotification
          key={toast.id}
          message={toast.message}
          type={toast.type}
          onClose={hideToast}
        />
      )}
    </div>
  );
}
