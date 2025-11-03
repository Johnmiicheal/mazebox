'use client';

import React, { useState } from 'react';
import { useGameStats } from '@/context/GameContext';
import { Award, Trophy, PiggyBank, Flame, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const GameStats: React.FC = () => {
  const stats = useGameStats();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      <div className={`bg-neutral-900/30 active:scale-95 backdrop-blur-xl border border-white/10 overflow-hidden transition-all duration-400 ${isExpanded ? 'rounded-[15px]' : 'rounded-[50px]'}`}>
        {/* Header - Always Visible */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full px-4 py-2 flex items-center justify-between hover:bg-white/5 transition"
        >
          <div className="flex items-center gap-3 mr-3">
            <div className="w-10 h-10 bg-pink-400/10 backdrop-blur-xl rounded-full flex items-center justify-center">
              <Award size={16} className="text-pink-400" />
            </div>
            <div className="text-left flex items-center gap-2">
              <div className="text-white font-bold">{stats.totalPoints}</div>
              <div className="text-white/60">Points</div>
            </div>
          </div>
          {isExpanded ? (
            <ChevronUp size={20} className="text-white/60" />
          ) : (
            <ChevronDown size={20} className="text-white/60" />
          )}
        </button>

        {/* Expanded Stats */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              exit={{ height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="px-4 pb-4 space-y-3 border-t border-white/10 pt-3">
                {/* Treasures */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-purple-400/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <Trophy size={16} className="text-purple-400" />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-white font-medium">{stats.totalTreasures}</div>
                    <div className="text-white/60 text-xs">Treasures</div>
                  </div>
                </div>

                {/* Money Saved (Weekly) */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-400/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <PiggyBank size={16} className="text-green-400" />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-white font-medium">£{stats.weeklyMoneySaved}</div>
                    <div className="text-white/60 text-xs">This Week</div>
                  </div>
                </div>

                {/* Streak */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-orange-400/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <Flame size={16} className="text-orange-400" />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-white font-medium">{stats.dailyStreak} Days</div>
                    <div className="text-white/60 text-xs">Streak</div>
                  </div>
                </div>

                {/* Total Savings */}
                {stats.totalMoneySaved > 0 && (
                  <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3 mt-3">
                    <div className="text-xs text-white/70 mb-1">Total Saved</div>
                    <div className="text-xl font-bold text-green-400">£{stats.totalMoneySaved}</div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default GameStats;

