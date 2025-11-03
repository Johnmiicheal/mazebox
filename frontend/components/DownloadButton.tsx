"use client";

import React from 'react';
import { Download } from 'lucide-react';
import { motion } from 'framer-motion';

export default function DownloadButton() {
  const handleDownload = () => {
    // Create a link and trigger download
    const link = document.createElement('a');
    link.href = '/apk/map.apk';
    link.download = 'mini-map.apk';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <button
      onClick={handleDownload}
      className="bg-neutral-900/90 backdrop-blur-xl rounded-2xl shadow-xl px-4 py-3 flex items-center gap-2 
                 hover:bg-green-600 transition-all w-full group"
    >
      <Download className="text-green-400 group-hover:text-white" size={18} />
      <span className="text-white text-sm font-medium">Download Android App</span>
    </button>
  );
}

