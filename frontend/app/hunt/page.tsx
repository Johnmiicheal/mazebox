'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { getTreasureById, RARITY_CONFIG } from '@/data/treasures';
import { NTU_BUILDINGS } from '@/data/ntu-buildings';
import { useGameStore, useIsTreasureCollected } from '@/context/GameContext';
import ARTreasureView from '@/components/game/ARTreasureView';
import CollectionOverlay from '@/components/game/CollectionOverlay';
import { ArrowLeft, MapPin, Award } from 'lucide-react';

function HuntPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const treasureId = searchParams.get('id');
  
  const [treasure, setTreasure] = useState<ReturnType<typeof getTreasureById>>(undefined);
  const [building, setBuilding] = useState<any>(null);
  const [showCollection, setShowCollection] = useState(false);
  const [showAR, setShowAR] = useState(false);
  const [aiResponse, setAiResponse] = useState<string>('');
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  
  const isCollected = useIsTreasureCollected(treasureId || '');
  const collectTreasure = useGameStore((state) => state.collectTreasure);

  useEffect(() => {
    if (!treasureId) {
      return;
    }

    const foundTreasure = getTreasureById(treasureId);
    if (foundTreasure) {
      setTreasure(foundTreasure);
      
      // Find building
      const foundBuilding = NTU_BUILDINGS.find(b => b.id === foundTreasure.buildingId);
      setBuilding(foundBuilding);
    }
  }, [treasureId]);

  const handleCollect = async () => {
    if (!treasure || isCollected) return;
    
    // Collect treasure
    collectTreasure(treasure.id, treasure.points);
    
    // Call AI for contextual response
    setIsLoadingAI(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: `I just found the ${treasure.name} at ${building?.name || 'this location'}! Tell me something interesting about this place in one engaging sentence.`,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.text) {
          setAiResponse(data.text);
        }
      }
    } catch (error) {
      console.error('Failed to get AI response:', error);
      // Use flavor text as fallback
      setAiResponse(treasure.flavorText);
    } finally {
      setIsLoadingAI(false);
    }
    
    // Show collection overlay
    setShowCollection(true);
  };

  const handleContinue = () => {
    setShowCollection(false);
    router.push('/');
  };

  if (!treasureId) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-white text-2xl font-bold mb-4">No Treasure Found</h1>
          <p className="text-white/70 mb-6">Scan a QR code to start your treasure hunt!</p>
          <button
            onClick={() => router.push('/')}
            className="bg-pink-400 text-black px-6 py-3 rounded-xl font-medium"
          >
            Return to Map
          </button>
        </div>
      </div>
    );
  }

  if (!treasure) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white">Loading treasure...</div>
      </div>
    );
  }

  const rarityConfig = RARITY_CONFIG[treasure.rarity];

  return (
    <>
      <div className="min-h-screen bg-black text-white relative overflow-hidden">
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-20 bg-gradient-to-b from-black/80 to-transparent p-4">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-2 text-white/80 hover:text-white transition"
          >
            <ArrowLeft size={20} />
            <span>Back to Map</span>
          </button>
        </div>

        {/* AR View or 3D Viewer */}
        {showAR ? (
          <ARTreasureView
            treasure={treasure}
            onCollect={handleCollect}
            onClose={() => setShowAR(false)}
          />
        ) : (
          <div className="flex flex-col items-center justify-center min-h-screen p-6">
            {/* Treasure Info Card */}
            <div className="w-full max-w-md bg-neutral-900/90 backdrop-blur-xl rounded-2xl shadow-xl p-6 mb-6">
              {/* Rarity Badge */}
              <div className="flex items-center justify-between mb-4">
                <div className={`px-3 py-1 rounded-full text-xs font-bold ${rarityConfig.textColor} bg-white/10`}>
                  {rarityConfig.label}
                </div>
                {isCollected && (
                  <div className="flex items-center gap-1 text-green-400 text-sm">
                    <Award size={16} />
                    <span>Collected</span>
                  </div>
                )}
              </div>

              {/* Treasure Name */}
              <h1 className="text-2xl font-bold mb-2">{treasure.name}</h1>
              
              {/* Location */}
              {building && (
                <div className="flex items-center gap-2 text-white/70 mb-4">
                  <MapPin size={16} />
                  <span className="text-sm">{building.name}</span>
                </div>
              )}

              {/* Description */}
              <p className="text-white/80 text-sm mb-4">{treasure.description}</p>

              {/* Flavor Text */}
              <div className="bg-white/5 rounded-lg p-3 mb-4">
                <p className="text-white/60 text-xs italic">"{treasure.flavorText}"</p>
              </div>

              {/* Points */}
              <div className="flex items-center gap-2 mb-6">
                <Award size={20} className="text-pink-400" />
                <span className="text-xl font-bold text-pink-400">{treasure.points} points</span>
              </div>

              {/* Actions */}
              <div className="space-y-3">
                {!isCollected ? (
                  <>
                    <button
                      onClick={() => setShowAR(true)}
                      className="w-full bg-pink-400 text-black py-3 rounded-xl font-bold hover:bg-pink-300 transition"
                    >
                      View in AR
                    </button>
                    <button
                      onClick={handleCollect}
                      className="w-full bg-white/10 text-white py-3 rounded-xl font-medium hover:bg-white/20 transition"
                    >
                      Collect Without AR
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => router.push('/')}
                    className="w-full bg-white/10 text-white py-3 rounded-xl font-medium hover:bg-white/20 transition"
                  >
                    Return to Map
                  </button>
                )}
              </div>
            </div>

            {/* Building Info */}
            {building && (
              <div className="w-full max-w-md bg-neutral-900/70 backdrop-blur-xl rounded-xl p-4 text-center">
                <p className="text-white/60 text-xs">
                  Located at <span className="text-white font-medium">{building.name}</span>
                </p>
                <p className="text-white/40 text-xs mt-1">{building.campus} Campus</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Collection Overlay */}
      {showCollection && treasure && (
        <CollectionOverlay
          treasure={treasure}
          onContinue={handleContinue}
          aiResponse={aiResponse || treasure.flavorText}
        />
      )}
    </>
  );
}

export default function HuntPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    }>
      <HuntPageContent />
    </Suspense>
  );
}

