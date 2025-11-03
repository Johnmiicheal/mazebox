'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Treasure, RARITY_CONFIG } from '@/data/treasures';
import { Award, Sparkles, TrendingUp } from 'lucide-react';
import { useGameStats } from '@/context/GameContext';

interface CollectionOverlayProps {
  treasure: Treasure;
  onContinue: () => void;
  aiResponse?: string;
}

const CollectionOverlay: React.FC<CollectionOverlayProps> = ({
  treasure,
  onContinue,
  aiResponse,
}) => {
  const [showAI, setShowAI] = useState(false);
  const stats = useGameStats();
  const rarityConfig = RARITY_CONFIG[treasure.rarity];

  useEffect(() => {
    // Trigger confetti animation
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };

    const randomInRange = (min: number, max: number) => {
      return Math.random() * (max - min) + min;
    };

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        clearInterval(interval);
        return;
      }

      const particleCount = 50 * (timeLeft / duration);

      // Confetti from left
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
        colors: [rarityConfig.color, '#ffffff', '#22d3ee'],
      });

      // Confetti from right
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
        colors: [rarityConfig.color, '#ffffff', '#22d3ee'],
      });
    }, 250);

    // Show AI response after 1.5 seconds
    if (aiResponse) {
      setTimeout(() => setShowAI(true), 1500);
    }

    return () => {
      clearInterval(interval);
    };
  }, [rarityConfig.color, aiResponse]);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/90 backdrop-blur-xl z-50 flex items-center justify-center p-6"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: 'spring', damping: 15 }}
          className="w-full max-w-md"
        >
          {/* Main Card */}
          <div className="bg-neutral-900/95 backdrop-blur-xl rounded-3xl p-8 text-center shadow-2xl">
            {/* Icon */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.3, type: 'spring', damping: 10 }}
              className="mb-6"
            >
              <div className="w-24 h-24 mx-auto bg-gradient-to-br from-pink-400 to-blue-500 rounded-full flex items-center justify-center">
                <Sparkles size={48} className="text-white" />
              </div>
            </motion.div>

            {/* Success Message */}
            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-3xl font-bold text-white mb-2"
            >
              Treasure Collected!
            </motion.h1>

            {/* Treasure Name */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mb-6"
            >
              <p className="text-xl text-white font-medium mb-1">{treasure.name}</p>
              <div className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${rarityConfig.textColor} bg-white/10`}>
                {rarityConfig.label}
              </div>
            </motion.div>

            {/* Points Earned */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.6, type: 'spring' }}
              className="bg-white/5 rounded-2xl p-4 mb-6"
            >
              <div className="flex items-center justify-center gap-2 mb-2">
                <Award size={24} className="text-pink-400" />
                <span className="text-3xl font-bold text-pink-400">+{treasure.points}</span>
              </div>
              <p className="text-white/60 text-sm">Points Earned</p>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="grid grid-cols-3 gap-3 mb-6"
            >
              <div className="bg-white/5 rounded-xl p-3">
                <div className="text-white font-bold text-lg">{stats.totalPoints}</div>
                <div className="text-white/60 text-xs">Total Points</div>
              </div>
              <div className="bg-white/5 rounded-xl p-3">
                <div className="text-white font-bold text-lg">{stats.totalTreasures}</div>
                <div className="text-white/60 text-xs">Treasures</div>
              </div>
              <div className="bg-white/5 rounded-xl p-3">
                <div className="text-white font-bold text-lg">{stats.dailyStreak}</div>
                <div className="text-white/60 text-xs">Day Streak</div>
              </div>
            </motion.div>

            {/* AI Response */}
            {showAI && aiResponse && (
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="bg-pink-400/10 border border-pink-400/30 rounded-xl p-4 mb-6"
              >
                <div className="flex items-start gap-2">
                  <TrendingUp size={16} className="text-pink-400 mt-1 flex-shrink-0" />
                  <p className="text-white/90 text-sm text-left">{aiResponse}</p>
                </div>
              </motion.div>
            )}

            {/* Continue Button */}
            <motion.button
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.8 }}
              onClick={onContinue}
              className="w-full bg-pink-400 text-black py-4 rounded-xl font-bold text-lg hover:bg-pink-300 transition"
            >
              Continue Exploring
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CollectionOverlay;

