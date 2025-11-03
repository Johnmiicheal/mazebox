'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Map, ListChecks, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';

const GameNav: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();

  const navItems = [
    { icon: Map, label: 'Map', path: '/' },
    { icon: ListChecks, label: 'Quests', path: '/quests' },
    { icon: Trophy, label: 'Leaderboard', path: '/leaderboard' },
  ];

  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.3 }}
      className="fixed bottom-5 w-full z-30"
    >
      <div className="bg-neutral-900/35 backdrop-blur-xl rounded-full border border-white/10 p-2 w-fit mx-auto">
        <div className="flex items-center gap-2 w-full justify-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;

            return (
              <button
                key={item.path}
                onClick={() => router.push(item.path)}
                className={`relative flex flex-col items-center gap-1 w-[100px] px-6 py-3 rounded-full transition ${
                  isActive
                    ? 'bg-pink-400/40 backdrop-blur-xl text-black'
                    : 'text-white/70 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon size={22} />
                <span className="text-xs font-medium">{item.label}</span>

                {/* Active indicator */}
                {isActive && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute inset-0 bg-pink-400/40 backdrop-blur-xl rounded-full -z-10"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};

export default GameNav;

