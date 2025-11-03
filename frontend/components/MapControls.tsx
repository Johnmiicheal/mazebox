"use client";

import React from "react";
import { Box, Layers, ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import DownloadButton from "./DownloadButton";
import GameStats from "./game/GameStats";

interface MapControlsProps {
  is3D: boolean;
  onToggle3D: () => void;
  turnDirections: any[];
  showDirections: boolean;
  onToggleDirections: () => void;
  selectedLocation?: { lat: number; lng: number; name: string } | null;
}

const MapControls: React.FC<MapControlsProps> = ({
  is3D,
  onToggle3D,
  turnDirections,
  showDirections,
  onToggleDirections,
  selectedLocation,
}) => {
  const [showStreetView, setShowStreetView] = React.useState(false);
  const GOOGLE_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  return (
    <div className="space-y-3">
      <GameStats />
      {/* Legend */}
      <div className="bg-neutral-900/30 backdrop-blur-xl rounded-2xl px-4 py-3 min-w-[200px] hidden lg:block">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
          <span className="text-white text-xs font-medium">Your Location</span>
        </div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-2 h-2 bg-red-400 rounded-full"></div>
          <span className="text-white text-xs font-medium">Destination</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-6 h-0.5 bg-pink-400"></div>
          <span className="text-white text-xs font-medium">Route</span>
        </div>
      </div>

      {/* 3D/2D Toggle */}
      <button
        onClick={onToggle3D}
        className="bg-neutral-900/30 backdrop-blur-xl rounded-2xl px-4 py-3 flex items-center gap-2 hover:bg-neutral-900 transition-all w-full"
      >
        {is3D ? (
          <Box className="text-white" size={18} />
        ) : (
          <Layers className="text-white" size={18} />
        )}
        <span className="text-white text-sm font-medium">
          {is3D ? "3D View" : "2D View"}
        </span>
      </button>

      {/* Download APK Button */}
      {!selectedLocation && (
      <DownloadButton />
      )}

      {/* Turn Directions (Collapsible) */}
      {turnDirections.length > 0 && (
        <div className="bg-neutral-900/30 backdrop-blur-xl rounded-2xl overflow-hidden">
          <button
            onClick={onToggleDirections}
            className="w-full px-4 py-3 flex items-center justify-between hover:bg-neutral-800 transition"
          >
            <span className="text-white text-sm font-medium">
              Turn-by-turn ({turnDirections.length})
            </span>
            {showDirections ? (
              <ChevronUp className="text-white" size={16} />
            ) : (
              <ChevronDown className="text-white" size={16} />
            )}
          </button>

          <AnimatePresence>
            {showDirections && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: "auto" }}
                exit={{ height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-3 space-y-2 max-h-64 overflow-y-auto custom-scrollbar">
                  {turnDirections.map((step: any, idx: number) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2 text-xs text-white/80"
                    >
                      <span className="text-pink-400 font-bold mt-0.5">
                        {idx + 1}.
                      </span>
                      <span className="flex-1">{step.instruction}</span>
                      {step.distance && (
                        <span className="text-white/60">
                          {Math.round(step.distance)}m
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Street View (Collapsible) */}
      {selectedLocation && GOOGLE_API_KEY && (
        <div className="bg-neutral-900/30 backdrop-blur-xl rounded-2xl overflow-hidden lg:min-w-[500px]">
          <button
            onClick={() => setShowStreetView(!showStreetView)}
            className="w-full px-4 py-3 flex items-center justify-between hover:bg-neutral-800 transition"
          >
            <span className="text-white text-sm font-medium">
              Street View
            </span>
            {showStreetView ? (
              <ChevronUp className="text-white" size={16} />
            ) : (
              <ChevronDown className="text-white" size={16} />
            )}
          </button>

          <AnimatePresence>
            {showStreetView && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: "auto" }}
                exit={{ height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="p-3">
                  <div className="relative aspect-video rounded-lg overflow-hidden bg-neutral-800">
                    <iframe
                      src={`https://www.google.com/maps/embed/v1/streetview?key=${GOOGLE_API_KEY}&location=${selectedLocation.lat},${selectedLocation.lng}&heading=0&pitch=0&fov=90`}
                      className="w-full h-full"
                      frameBorder="0"
                      style={{ border: 0 }}
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                  {selectedLocation.name && (
                    <p className="text-xs text-white/70 mt-2 truncate">{selectedLocation.name}</p>
                  )}
                  <p className="text-xs text-white/50 mt-1">
                    {selectedLocation.lat.toFixed(5)}, {selectedLocation.lng.toFixed(5)}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default MapControls;

