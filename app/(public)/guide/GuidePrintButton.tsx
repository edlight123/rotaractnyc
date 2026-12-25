'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import PDF components — they use canvas/node APIs that break SSR
const PDFDownloader = dynamic(() => import('./PDFDownloader'), { ssr: false });

export default function GuidePrintButton() {
  const [showPDF, setShowPDF] = useState(false);

  if (!showPDF) {
    return (
      <button
        onClick={() => setShowPDF(true)}
        className="btn-lg bg-white/15 text-white backdrop-blur-sm hover:bg-white/25 focus-visible:ring-white"
      >
        Download PDF
      </button>
    );
  }

  return <PDFDownloader guide="member" />;
}
