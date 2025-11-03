'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useGameStats } from '@/context/GameContext';
import LeaderboardEntry from '@/components/game/LeaderboardEntry';
import GameNav from '@/components/game/GameNav';
import { ArrowLeft, Trophy, TrendingUp, Zap, Crown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface LeaderboardPlayer {
  id: string;
  name: string;
  points: number;
  treasures: number;
  moneySaved: number;
  isCurrentUser: boolean;
  position: number;
}

interface ActivityEntry {
  id: string;
  name: string;
  action: string;
  timestamp: number;
  points: number;
}

// GitHub-style generated usernames
const ADJECTIVES = ['happy', 'clever', 'swift', 'brave', 'wise', 'calm', 'bold', 'bright', 'cool', 'kind'];
const NOUNS = ['panda', 'fox', 'tiger', 'eagle', 'wolf', 'bear', 'hawk', 'lion', 'owl', 'raven'];

const generateUsername = (index: number) => {
  const adjIndex = index % ADJECTIVES.length;
  const nounIndex = Math.floor(index / ADJECTIVES.length) % NOUNS.length;
  const number = Math.floor(Math.random() * 900) + 100;
  return `${ADJECTIVES[adjIndex]}-${NOUNS[nounIndex]}-${number}`;
};

const PLAYER_NAMES = Array.from({ length: 15 }, (_, i) => generateUsername(i));

// Simulated actions
const ACTIONS = [
  'found Engineering Crystal',
  'completed Pack Your Lunch quest',
  'found Golden Compass',
  'completed Walk It Out quest',
  'discovered Nature Orb',
  'saved £5 today',
  'completed treasure hunt',
  'navigated across campus',
];

export default function LeaderboardPage() {
  const router = useRouter();
  const stats = useGameStats();
  const [players, setPlayers] = useState<LeaderboardPlayer[]>([]);
  const [activityFeed, setActivityFeed] = useState<ActivityEntry[]>([]);
  const [view, setView] = useState<'points' | 'savings'>('points');
  const [fakePlayers] = useState<LeaderboardPlayer[]>(() => {
    // Generate fake players ONCE on mount
    return PLAYER_NAMES.slice(0, 12).map((name, index) => ({
      id: `player-${index}`,
      name,
      points: Math.floor(Math.random() * 800) + 200,
      treasures: Math.floor(Math.random() * 6) + 1,
      moneySaved: Math.floor(Math.random() * 50) + 10,
      isCurrentUser: false,
      position: index + 2,
    }));
  });

  // Update leaderboard when stats or view changes
  useEffect(() => {
    const currentPlayer: LeaderboardPlayer = {
      id: 'current-user',
      name: 'You',
      points: stats.totalPoints,
      treasures: stats.totalTreasures,
      moneySaved: stats.totalMoneySaved,
      isCurrentUser: true,
      position: 1,
    };

    // Combine and sort
    const allPlayers = [currentPlayer, ...fakePlayers].sort((a, b) => 
      view === 'points' ? b.points - a.points : b.moneySaved - a.moneySaved
    );

    // Assign positions
    allPlayers.forEach((player, index) => {
      player.position = index + 1;
    });

    setPlayers(allPlayers);
  }, [stats.totalPoints, stats.totalTreasures, stats.totalMoneySaved, view, fakePlayers]);

  // Simulate activity feed
  useEffect(() => {
    const generateActivity = () => {
      const name = PLAYER_NAMES[Math.floor(Math.random() * PLAYER_NAMES.length)];
      const action = ACTIONS[Math.floor(Math.random() * ACTIONS.length)];
      const points = Math.floor(Math.random() * 100) + 20;
      
      const newActivity: ActivityEntry = {
        id: `activity-${Date.now()}`,
        name,
        action,
        timestamp: Date.now(),
        points,
      };

      setActivityFeed((prev) => [newActivity, ...prev].slice(0, 10)); // Keep last 10
    };

    // Generate initial activity
    for (let i = 0; i < 5; i++) {
      setTimeout(() => generateActivity(), i * 500);
    }

    // Continue generating activity
    const interval = setInterval(() => {
      generateActivity();
    }, 3000 + Math.random() * 7000); // Random interval 3-10s

    return () => clearInterval(interval);
  }, []);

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

          <div className="flex items-center gap-3 mb-4">
            <div>
              <h1 className="text-3xl font-bold">Leaderboard</h1>
              <p className="text-white/60 text-sm">See how you rank against other players</p>
            </div>
          </div>

          {/* View Toggle */}
          <div className="flex gap-2">
            <button
              onClick={() => setView('points')}
              className={`flex-1 py-2 rounded-xl font-medium text-sm transition ${
                view === 'points'
                  ? 'bg-pink-400 text-black'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Trophy size={16} className="inline mr-1" />
              Top Explorers
            </button>
            <button
              onClick={() => setView('savings')}
              className={`flex-1 py-2 rounded-xl font-medium text-sm transition ${
                view === 'savings'
                  ? 'bg-green-400 text-black'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <TrendingUp size={16} className="inline mr-1" />
              Top Savers
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4">
        {/* Leaderboard */}
        <div className="mb-8">
          <div className="space-y-2">
            {players.map((player, index) => (
              <motion.div
                key={player.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <LeaderboardEntry player={player} view={view} />
              </motion.div>
            ))}
          </div>
        </div>

        {/* Live Activity Feed */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Zap size={20} className="text-pink-400" />
            <h2 className="text-xl font-bold">Live Activity</h2>
            <div className="ml-auto">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            </div>
          </div>

          <div className="bg-neutral-900/50 backdrop-blur-xl rounded-2xl p-4 max-h-96 overflow-y-auto custom-scrollbar">
            <AnimatePresence mode="popLayout">
              {activityFeed.map((activity) => (
                <motion.div
                  key={activity.id}
                  initial={{ opacity: 0, height: 0, y: -10 }}
                  animate={{ opacity: 1, height: 'auto', y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="border-b border-white/10 last:border-0 py-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <span className="font-medium text-pink-400">{activity.name}</span>
                      <span className="text-white/70 text-sm"> {activity.action}</span>
                    </div>
                    <div className="text-white/60 text-xs">
                      {new Date(activity.timestamp).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </div>
                  </div>
                  <div className="text-xs text-white/50 mt-1">
                    +{activity.points} points
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {activityFeed.length === 0 && (
              <div className="text-center text-white/40 py-8">
                <Zap size={32} className="mx-auto mb-2 opacity-50" />
                <p className="text-sm">Waiting for activity...</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Game Navigation */}
      <GameNav />
    </div>
  );
}

