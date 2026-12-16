import React, { Suspense, useCallback, useState } from 'react';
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
import BrochureModal from '../components/modals/BrochureModal';
import GoldOfferModal from '../components/modals/GoldOfferModal';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { useScrollToTop } from '../hooks/useScrollToTop';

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

  const openOfferVideo = useCallback(() => {
    setIsGoldOfferOpen(true);
  }, []);

  return (
    <div className="min-h-screen flex flex-col relative font-sans selection:bg-[#22233b] selection:text-white bg-[#f3f5fa] text-[#181a2f]">
      <ScrollProgressBar />
      <Interactive3DBackground />

      <Navbar />

      <main className="relative z-10 flex-1">
        <ErrorBoundary>
          <Suspense fallback={<PageLoader />}>
            <Outlet
              context={{
                onShowToast: showToast,
                onOpenBrochure: openBrochureModal,
                onOpenOfferVideo: openOfferVideo,
              }}
            />
          </Suspense>
        </ErrorBoundary>
      </main>

      <Footer onOpenBrochure={openBrochureModal} />

      <FloatingWhatsApp />
      <MobileBottomBar />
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
        onBookVisit={() => navigate('/contact')}
      />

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
