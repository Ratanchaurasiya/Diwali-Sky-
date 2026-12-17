'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { MotionConfig } from 'framer-motion';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import Interactive3DBackground from '@/components/3d/Interactive3DBackground';
import ScrollProgressBar from '@/components/common/ScrollProgressBar';
import FloatingWhatsApp from '@/components/common/FloatingWhatsApp';
import MobileBottomBar from '@/components/common/MobileBottomBar';
import BackToTop from '@/components/common/BackToTop';
import ToastNotification from '@/components/common/ToastNotification';
import ErrorBoundary from '@/components/common/ErrorBoundary';
import { useScrollToTop } from '@/hooks/useScrollToTop';
import { LayoutActionsContext } from '@/hooks/useLayoutActions';
import { initContentProtection } from '@/utils/contentProtection';

const BrochureModal = dynamic(() => import('@/components/modals/BrochureModal'), {
  ssr: false,
});
const GoldOfferModal = dynamic(() => import('@/components/modals/GoldOfferModal'), {
  ssr: false,
});

export default function MainLayout({ children }) {
  const router = useRouter();

  const [toast, setToast] = useState(null);
  const [isBrochureOpen, setIsBrochureOpen] = useState(false);
  const [brochureAccess, setBrochureAccess] = useState(null);
  const [isGoldOfferOpen, setIsGoldOfferOpen] = useState(false);

  useScrollToTop();

  useEffect(() => {
    const cleanup = initContentProtection();
    return () => {
      cleanup?.();
    };
  }, []);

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
    router.push('/contact');
  }, [router]);

  const contextValue = useMemo(
    () => ({
      onShowToast: showToast,
      onOpenBrochure: openBrochureModal,
      onOpenOfferVideo: openOfferVideo,
    }),
    [showToast, openBrochureModal, openOfferVideo]
  );

  return (
    <MotionConfig reducedMotion="user">
      <LayoutActionsContext.Provider value={contextValue}>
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
            <ErrorBoundary>{children}</ErrorBoundary>
          </main>

          <Footer onOpenBrochure={openBrochureModal} />

          <FloatingWhatsApp />
          <MobileBottomBar />
          <BackToTop />

          {isBrochureOpen && (
            <BrochureModal
              isOpen={isBrochureOpen}
              onClose={closeBrochureModal}
              brochureAccess={brochureAccess}
              onUnlock={setBrochureAccess}
              onResetAccess={resetBrochureAccess}
              onShowToast={showToast}
            />
          )}

          {isGoldOfferOpen && !isBrochureOpen && (
            <GoldOfferModal
              isOpen={isGoldOfferOpen && !isBrochureOpen}
              onClose={closeOfferVideo}
              onBookVisit={handleBookFromOffer}
            />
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
      </LayoutActionsContext.Provider>
    </MotionConfig>
  );
}
