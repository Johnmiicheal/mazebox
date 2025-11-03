'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { DAILY_QUESTS, QUEST_CATEGORIES, Quest } from '@/data/quests';
import { useGameStore, useIsQuestCompleted, useGameStats } from '@/context/GameContext';
import QuestCard from '@/components/game/QuestCard';
import GameNav from '@/components/game/GameNav';
import { ArrowLeft, PiggyBank, TrendingUp, Award, Flame } from 'lucide-react';
import { motion } from 'framer-motion';

export default function QuestsPage() {
  const router = useRouter();
  const stats = useGameStats();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Filter quests by category
  const filteredQuests = selectedCategory === 'All'
    ? DAILY_QUESTS
    : DAILY_QUESTS.filter(q => q.category === selectedCategory);

  // Get unique categories
  const categories = ['All', ...Object.keys(QUEST_CATEGORIES)];

  return (
    <div className="min-h-screen bg-black text-white pb-32">
      {/* Header */}
      <div className="bg-neutral-900/90 backdrop-blur-xl border-b border-white/10 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto p-4">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-2 text-white/80 hover:text-white transition mb-4"
          >
            <ArrowLeft size={20} />
            <span>Back to Map</span>
          </button>

          <h1 className="text-3xl font-bold mb-2">Daily Quests</h1>
          <p className="text-white/60 text-sm">Complete quests to earn points and save money!</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="max-w-4xl mx-auto p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {/* Total Points */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-neutral-900/90 backdrop-blur-xl rounded-2xl p-4 text-center"
          >
            <Award size={24} className="text-pink-400 mx-auto mb-2" />
            <div className="text-2xl font-bold">{stats.totalPoints}</div>
            <div className="text-xs text-white/60">Total Points</div>
          </motion.div>

          {/* Quests Completed */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-neutral-900/90 backdrop-blur-xl rounded-2xl p-4 text-center"
          >
            <TrendingUp size={24} className="text-green-400 mx-auto mb-2" />
            <div className="text-2xl font-bold">{stats.totalQuests}</div>
            <div className="text-xs text-white/60">Quests Done</div>
          </motion.div>

          {/* Money Saved (Weekly) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-neutral-900/90 backdrop-blur-xl rounded-2xl p-4 text-center"
          >
            <PiggyBank size={24} className="text-green-400 mx-auto mb-2" />
            <div className="text-2xl font-bold">£{stats.weeklyMoneySaved}</div>
            <div className="text-xs text-white/60">This Week</div>
          </motion.div>

          {/* Streak */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-neutral-900/90 backdrop-blur-xl rounded-2xl p-4 text-center"
          >
            <Flame size={24} className="text-orange-400 mx-auto mb-2" />
            <div className="text-2xl font-bold">{stats.dailyStreak}</div>
            <div className="text-xs text-white/60">Day Streak</div>
          </motion.div>
        </div>

        {/* Total Savings Banner */}
        {stats.totalMoneySaved > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-2xl p-4 mb-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-white/70 mb-1">Total Money Saved</div>
                <div className="text-3xl font-bold text-green-400">£{stats.totalMoneySaved}</div>
              </div>
              <PiggyBank size={48} className="text-green-400/50" />
            </div>
            <div className="mt-2 text-xs text-white/60">
              Keep it up! Smart financial habits pay off 💰
            </div>
          </motion.div>
        )}

        {/* Category Filter */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-xl font-medium text-sm whitespace-nowrap transition ${
                selectedCategory === category
                  ? 'bg-pink-400 text-black'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Quest List */}
        <div className="space-y-4 pb-20">
          {filteredQuests.map((quest, index) => (
            <motion.div
              key={quest.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index }}
            >
              <QuestCard quest={quest} />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Game Navigation */}
      <GameNav />
    </div>
  );
}

