'use client';

import React from 'react';
import { Trophy, Award, PiggyBank, Crown } from 'lucide-react';
import { motion } from 'framer-motion';

interface LeaderboardPlayer {
  id: string;
  name: string;
  points: number;
  treasures: number;
  moneySaved: number;
  isCurrentUser: boolean;
  position: number;
}

interface LeaderboardEntryProps {
  player: LeaderboardPlayer;
  view: 'points' | 'savings';
}

const LeaderboardEntry: React.FC<LeaderboardEntryProps> = ({ player, view }) => {
  const isTopThree = player.position <= 3;
  
  // Medal colors for top 3
  const medalColors = {
    1: 'text-yellow-400',
    2: 'text-gray-300',
    3: 'text-orange-400',
  };

  // Avatar colors (deterministic based on player ID)
  const avatarColors = [
    'bg-red-500',
    'bg-blue-500',
    'bg-green-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-indigo-500',
    'bg-pink-500',
    'bg-orange-500',
  ];
  
  const colorIndex = player.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % avatarColors.length;
  const avatarColor = player.isCurrentUser ? 'bg-pink-400' : avatarColors[colorIndex];

  // Get initials from username
  const getInitials = (name: string) => {
    if (name === 'You') return 'YU';
    // For generated usernames like "happy-panda-123", take first letter of each word
    const parts = name.split('-');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <motion.div
      whileHover={{ scale: player.isCurrentUser ? 1.02 : 1.0 }}
      className={`rounded-2xl p-4 transition ${
        player.isCurrentUser
          ? 'bg-pink-500/20 border-2 border-pink-400/50'
          : 'bg-neutral-900/90 backdrop-blur-xl border border-white/10'
      }`}
    >
      <div className="flex items-center gap-4">
        {/* Position / Medal */}
        <div className="w-10 text-center flex-shrink-0">
          {isTopThree ? (
            <Crown size={24} className={`mx-auto ${medalColors[player.position as 1 | 2 | 3]}`} />
          ) : (
            <span className="text-lg font-bold text-white/60">#{player.position}</span>
          )}
        </div>

        {/* Avatar */}
        <div className={`w-12 h-12 rounded-full ${avatarColor} flex items-center justify-center font-bold text-white flex-shrink-0 ${
          player.isCurrentUser ? 'ring-2 ring-pink-400' : ''
        }`}>
          {getInitials(player.name)}
        </div>

        {/* Player Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`font-bold truncate ${
              player.isCurrentUser ? 'text-pink-400' : 'text-white'
            }`}>
              {player.name}
            </span>
            {player.isCurrentUser && (
              <span className="px-2 py-0.5 bg-pink-400 text-black text-xs font-bold rounded">
                YOU
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 text-xs text-white/60">
            <div className="flex items-center gap-1">
              <Trophy size={12} />
              <span>{player.treasures} treasures</span>
            </div>
          </div>
        </div>

        {/* Points / Money */}
        <div className="text-right flex-shrink-0">
          {view === 'points' ? (
            <>
              <div className="flex items-center gap-1 justify-end mb-1">
                <Award size={18} className="text-pink-400" />
                <span className="text-xl font-bold text-pink-400">{player.points}</span>
              </div>
              <div className="text-xs text-white/60">points</div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-1 justify-end mb-1">
                <PiggyBank size={18} className="text-green-400" />
                <span className="text-xl font-bold text-green-400">£{player.moneySaved}</span>
              </div>
              <div className="text-xs text-white/60">saved</div>
            </>
          )}
        </div>
      </div>

      {/* User highlight message */}
      {player.isCurrentUser && (
        <div className="mt-3 pt-3 border-t border-pink-400/30">
          <p className="text-xs text-pink-400/80 text-center font-medium">
            Keep exploring to climb higher!
          </p>
        </div>
      )}
    </motion.div>
  );
};

export default LeaderboardEntry;

