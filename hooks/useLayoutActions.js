'use client';

import { createContext, useContext } from 'react';

export const LayoutActionsContext = createContext({
  onShowToast: () => {},
  onOpenBrochure: () => {},
  onOpenOfferVideo: () => {},
});

export function useLayoutActions() {
  return useContext(LayoutActionsContext);
}
