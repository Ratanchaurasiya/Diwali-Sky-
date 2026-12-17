'use client';

import { Download } from 'lucide-react';
import { useLayoutActions } from '@/hooks/useLayoutActions';

export default function OpenBrochureButton() {
  const { onOpenBrochure } = useLayoutActions();

  return (
    <button
      type="button"
      onClick={onOpenBrochure}
      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#c49a52] hover:bg-[#9e7839] text-white text-xs font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer"
    >
      <Download className="w-4 h-4" />
      <span>Download Brochure</span>
    </button>
  );
}
