'use client';

import React, { useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { TREASURES } from '@/data/treasures';
import { NTU_BUILDINGS } from '@/data/ntu-buildings';
import { Download, Printer } from 'lucide-react';

export default function QRGeneratorPage() {
  const canvasRefs = useRef<{ [key: string]: HTMLCanvasElement | null }>({});

  useEffect(() => {
    // Generate QR codes for all treasures
    TREASURES.forEach((treasure) => {
      const canvas = canvasRefs.current[treasure.id];
      if (canvas) {
        const url = `${window.location.origin}/hunt?id=${treasure.id}`;
        
        QRCode.toCanvas(canvas, url, {
          width: 300,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF',
          },
        }, (error) => {
          if (error) console.error('QR Code generation error:', error);
        });
      }
    });
  }, []);

  const handleDownloadAll = () => {
    TREASURES.forEach((treasure) => {
      const canvas = canvasRefs.current[treasure.id];
      if (canvas) {
        const url = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = `qr-${treasure.id}.png`;
        link.href = url;
        link.click();
      }
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadSingle = (treasureId: string) => {
    const canvas = canvasRefs.current[treasureId];
    if (canvas) {
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `qr-${treasureId}.png`;
      link.href = url;
      link.click();
    }
  };

  return (
    <>
      {/* Screen View */}
      <div className="min-h-screen bg-black text-white p-8 print:hidden">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold mb-2">QR Code Generator</h1>
            <p className="text-white/60">Generate QR codes for all treasure locations</p>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mb-8">
            <button
              onClick={handleDownloadAll}
              className="flex items-center gap-2 bg-pink-400 text-black px-6 py-3 rounded-xl font-bold hover:bg-pink-300 transition"
            >
              <Download size={20} />
              Download All
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 bg-white/10 text-white px-6 py-3 rounded-xl font-bold hover:bg-white/20 transition"
            >
              <Printer size={20} />
              Print Page
            </button>
          </div>

          {/* QR Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {TREASURES.map((treasure) => {
              const building = NTU_BUILDINGS.find(b => b.id === treasure.buildingId);
              
              return (
                <div
                  key={treasure.id}
                  className="bg-neutral-900/90 backdrop-blur-xl rounded-2xl p-6 border border-white/10"
                >
                  {/* QR Code */}
                  <div className="bg-white p-4 rounded-xl mb-4">
                    <canvas
                      ref={(el) => {
                        canvasRefs.current[treasure.id] = el;
                      }}
                      className="w-full"
                    />
                  </div>

                  {/* Info */}
                  <div className="mb-4">
                    <h3 className="font-bold text-lg mb-1">{treasure.name}</h3>
                    <p className="text-sm text-white/70 mb-1">{building?.name || 'Unknown Location'}</p>
                    <p className="text-xs text-white/50">{treasure.rarity} • {treasure.points} points</p>
                  </div>

                  {/* Download Button */}
                  <button
                    onClick={() => handleDownloadSingle(treasure.id)}
                    className="w-full bg-white/10 hover:bg-white/20 text-white py-2 rounded-lg text-sm font-medium transition"
                  >
                    Download QR
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Print View */}
      <div className="hidden print:block">
        <style jsx>{`
          @media print {
            @page {
              size: A4;
              margin: 1cm;
            }
          }
        `}</style>

        <div className="grid grid-cols-2 gap-8">
          {TREASURES.map((treasure) => {
            const building = NTU_BUILDINGS.find(b => b.id === treasure.buildingId);
            
            return (
              <div
                key={treasure.id}
                className="border-2 border-black rounded-lg p-6 break-inside-avoid"
              >
                {/* QR Code */}
                <div className="bg-white p-4 border-2 border-black rounded-lg mb-4">
                  <canvas
                    ref={(el) => {
                      canvasRefs.current[`${treasure.id}-print`] = el;
                    }}
                    className="w-full"
                  />
                </div>

                {/* Info */}
                <div className="text-center">
                  <h3 className="font-bold text-xl mb-2">{treasure.name}</h3>
                  <p className="text-sm mb-1">{building?.name || 'Unknown Location'}</p>
                  <p className="text-xs text-gray-600 mb-2">
                    {treasure.rarity} • {treasure.points} points
                  </p>
                  <div className="text-xs text-gray-500 mt-4 pt-4 border-t border-gray-300">
                    Scan to start treasure hunt!
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

