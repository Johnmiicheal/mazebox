'use client';

import React, { useState } from 'react';
import { Quest, DIFFICULTY_CONFIG } from '@/data/quests';
import { useGameStore, useIsQuestCompleted } from '@/context/GameContext';
import { TREASURES } from '@/data/treasures';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import * as LucideIcons from 'lucide-react';

interface QuestCardProps {
  quest: Quest;
}

const QuestCard: React.FC<QuestCardProps> = ({ quest }) => {
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  
  const isCompleted = useIsQuestCompleted(quest.id);
  const completeQuest = useGameStore((state) => state.completeQuest);
  const treasuresCollected = useGameStore((state) => state.treasuresCollected);
  const buildingsVisited = useGameStore((state) => state.buildingsVisited);
  const routesCompleted = useGameStore((state) => state.routesCompleted);

  // Get icon component
  const IconComponent = (LucideIcons as any)[quest.icon] || LucideIcons.Award;
  
  // Calculate progress
  const getProgress = (): { current: number; total: number; percentage: number } => {
    if (quest.type === 'collect') {
      const requiredCount = quest.requirements.count || 0;
      const collectedCount = quest.requirements.treasureIds
        ? quest.requirements.treasureIds.filter(id => treasuresCollected.includes(id)).length
        : treasuresCollected.length;
      return {
        current: Math.min(collectedCount, requiredCount),
        total: requiredCount,
        percentage: (Math.min(collectedCount, requiredCount) / requiredCount) * 100,
      };
    }
    
    if (quest.type === 'visit') {
      const requiredCount = quest.requirements.count || 0;
      const visitedCount = quest.requirements.buildingIds
        ? quest.requirements.buildingIds.filter(id => buildingsVisited.includes(id)).length
        : buildingsVisited.length;
      return {
        current: Math.min(visitedCount, requiredCount),
        total: requiredCount,
        percentage: (Math.min(visitedCount, requiredCount) / requiredCount) * 100,
      };
    }
    
    if (quest.type === 'navigate') {
      const requiredCount = quest.requirements.count || 1;
      return {
        current: Math.min(routesCompleted, requiredCount),
        total: requiredCount,
        percentage: (Math.min(routesCompleted, requiredCount) / requiredCount) * 100,
      };
    }
    
    // Financial quests - manual completion
    return {
      current: isCompleted ? 1 : 0,
      total: 1,
      percentage: isCompleted ? 100 : 0,
    };
  };

  const progress = getProgress();
  const canComplete = progress.percentage >= 100 && !isCompleted;
  const difficultyConfig = DIFFICULTY_CONFIG[quest.difficulty];

  // Category color mapping
  const categoryColors: Record<string, string> = {
    Exploration: 'pink',
    Navigation: 'pink',
    Financial: 'green',
  };
  const categoryColor = categoryColors[quest.category] || 'gray';

  const handleComplete = async () => {
    if (isCompleted) return;
    
    // For financial quests, show confirmation
    if (quest.type === 'financial' && !showConfirmation) {
      setShowConfirmation(true);
      return;
    }

    setIsCompleting(true);
    
    // Trigger confetti
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#22d3ee', '#10b981', '#f472b6', '#ffffff'],
    });

    // Complete quest
    completeQuest(quest.id, quest.reward, quest.moneySaved || 0);
    
    // Optional: Call AI for response
    if (quest.aiHint) {
      // Could display this in a toast or modal
      console.log('AI Hint:', quest.aiHint);
    }

    setTimeout(() => {
      setIsCompleting(false);
      setShowConfirmation(false);
    }, 1000);
  };

  return (
    <div
      className={`bg-neutral-900/90 backdrop-blur-xl rounded-2xl p-5 border transition ${
        isCompleted
          ? 'border-green-500/30 bg-green-500/5'
          : canComplete
          ? `border-${categoryColor}-400/50`
          : 'border-white/10'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start gap-3 flex-1">
          {/* Icon */}
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center ${
              isCompleted ? 'bg-green-500/20' : `bg-${categoryColor}-400/20`
            }`}
          >
            <IconComponent
              size={24}
              className={isCompleted ? 'text-green-400' : `text-${categoryColor}-400`}
            />
          </div>

          {/* Title & Description */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-lg font-bold">{quest.title}</h3>
              {isCompleted && (
                <LucideIcons.CheckCircle2 size={18} className="text-green-400" />
              )}
            </div>
            <p className="text-sm text-white/70">{quest.description}</p>
          </div>
        </div>

        {/* Difficulty Badge */}
        <div className={`px-2 py-1 rounded-full text-xs font-bold ${difficultyConfig.color} bg-white/10`}>
          {difficultyConfig.label}
        </div>
      </div>

      {/* Progress Bar (for non-financial quests) */}
      {quest.type !== 'financial' && (
        <div className="mb-3">
          <div className="flex justify-between text-xs text-white/60 mb-1">
            <span>Progress</span>
            <span>{progress.current}/{progress.total}</span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress.percentage}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className={`h-full ${
                isCompleted ? 'bg-green-400' : `bg-${categoryColor}-400`
              }`}
            />
          </div>
        </div>
      )}

      {/* Rewards */}
      <div className="flex items-center gap-4 mb-3">
        <div className="flex items-center gap-1">
          <LucideIcons.Award size={16} className="text-pink-400" />
          <span className="text-sm font-bold text-pink-400">{quest.reward} pts</span>
        </div>
        {quest.moneySaved && (
          <div className="flex items-center gap-1">
            <LucideIcons.PiggyBank size={16} className="text-green-400" />
            <span className="text-sm font-bold text-green-400">£{quest.moneySaved} saved</span>
          </div>
        )}
        <div className={`ml-auto px-2 py-1 rounded-full text-xs font-medium bg-${categoryColor}-400/20 text-${categoryColor}-400`}>
          {quest.category}
        </div>
      </div>

      {/* Action Button */}
      {!isCompleted && (
        <AnimatePresence>
          {quest.type === 'financial' && showConfirmation ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-white/5 rounded-md p-3 mb-3"
            >
              <p className="text-sm text-white/80 mb-3">Did you complete this financial goal?</p>
              <div className="flex gap-2">
                <button
                  onClick={handleComplete}
                  disabled={isCompleting}
                  className="flex-1 bg-green-500 text-white py-2 rounded-full font-medium hover:bg-green-400 transition disabled:opacity-50"
                >
                  Yes, I did it!
                </button>
                <button
                  onClick={() => setShowConfirmation(false)}
                  className="flex-1 bg-white/10 text-white py-2 rounded-full font-medium hover:bg-white/20 transition"
                >
                  Not yet
                </button>
              </div>
            </motion.div>
          ) : (
            <button
              onClick={handleComplete}
              disabled={!canComplete && quest.type !== 'financial'}
              className={`w-full py-3 rounded-full font-bold transition ${
                canComplete || quest.type === 'financial'
                  ? `bg-${categoryColor}-400 text-black hover:bg-${categoryColor}-300`
                  : 'bg-white/10 text-white/40 cursor-not-allowed'
              }`}
            >
              {quest.type === 'financial' ? 'Mark Complete' : canComplete ? 'Claim Reward' : 'In Progress'}
            </button>
          )}
        </AnimatePresence>
      )}

      {isCompleted && (
        <div className="bg-green-500/20 border border-green-500/30 rounded-full p-3 text-center">
          <span className="text-green-400 font-medium text-sm">✓ Completed!</span>
        </div>
      )}
    </div>
  );
};

export default QuestCard;

