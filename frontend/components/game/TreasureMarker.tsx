'use client';

import React from 'react';
import { Trophy, Lock } from 'lucide-react';
import { Treasure, RARITY_CONFIG } from '@/data/treasures';

interface TreasureMarkerProps {
  treasure: Treasure;
  isCollected: boolean;
  onClick: () => void;
}

/**
 * Custom treasure marker for Mapbox
 * Creates a pulsing treasure icon based on rarity
 */
const TreasureMarker: React.FC<TreasureMarkerProps> = ({ treasure, isCollected, onClick }) => {
  const rarityConfig = RARITY_CONFIG[treasure.rarity];

  return (
    <div
      onClick={onClick}
      className="relative cursor-pointer transform transition-transform hover:scale-110"
      style={{
        width: '48px',
        height: '48px',
      }}
    >
      {/* Pulse animation ring (only for uncollected) */}
      {!isCollected && (
        <div
          className="absolute inset-0 rounded-full animate-ping opacity-75"
          style={{
            backgroundColor: rarityConfig.color,
          }}
        />
      )}

      {/* Main marker */}
      <div
        className="relative w-12 h-12 rounded-full flex items-center justify-center shadow-xl border-2"
        style={{
          backgroundColor: isCollected ? '#525252' : rarityConfig.color,
          borderColor: isCollected ? '#404040' : '#ffffff',
        }}
      >
        {isCollected ? (
          <Lock size={24} className="text-white/60" />
        ) : (
          <Trophy size={24} className="text-white" />
        )}
      </div>

      {/* Rarity indicator dot */}
      {!isCollected && (
        <div
          className="absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white"
          style={{
            backgroundColor: rarityConfig.color,
          }}
        />
      )}
    </div>
  );
};

export default TreasureMarker;

