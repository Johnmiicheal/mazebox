/**
 * Game State Management with Zustand
 * Persists to localStorage and syncs across tabs
 */

'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface GameState {
  // Collections
  treasuresCollected: string[]; // Array of treasure IDs
  questsCompleted: string[]; // Array of quest IDs
  buildingsVisited: string[]; // Array of building IDs
  routesCompleted: number; // Count of navigation routes
  
  // Stats
  totalPoints: number;
  totalMoneySaved: number; // Total £ saved all time
  weeklyMoneySaved: number; // £ saved this week
  dailyStreak: number; // Consecutive days playing
  lastPlayedDate: string | null; // ISO date string
  
  // Session
  todayQuestsCompleted: string[]; // Quests completed today
  weekStartDate: string | null; // Week tracking for weekly savings
  
  // Actions
  collectTreasure: (treasureId: string, points: number) => void;
  completeQuest: (questId: string, points: number, moneySaved?: number) => void;
  visitBuilding: (buildingId: string) => void;
  completeRoute: () => void;
  resetWeeklyStats: () => void;
  resetDailyQuests: () => void;
  resetAllProgress: () => void;
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      // Initial state
      treasuresCollected: [],
      questsCompleted: [],
      buildingsVisited: [],
      routesCompleted: 0,
      totalPoints: 0,
      totalMoneySaved: 0,
      weeklyMoneySaved: 0,
      dailyStreak: 0,
      lastPlayedDate: null,
      todayQuestsCompleted: [],
      weekStartDate: null,

      // Collect a treasure
      collectTreasure: (treasureId: string, points: number) => {
        const state = get();
        
        // Don't collect twice
        if (state.treasuresCollected.includes(treasureId)) {
          return;
        }

        set({
          treasuresCollected: [...state.treasuresCollected, treasureId],
          totalPoints: state.totalPoints + points,
        });

        // Update streak
        updateDailyStreak(set, get);
      },

      // Complete a quest
      completeQuest: (questId: string, points: number, moneySaved = 0) => {
        const state = get();
        
        // Don't complete twice
        if (state.questsCompleted.includes(questId)) {
          return;
        }

        // Check if it's a new week
        checkAndResetWeekly(set, get);

        set({
          questsCompleted: [...state.questsCompleted, questId],
          todayQuestsCompleted: [...state.todayQuestsCompleted, questId],
          totalPoints: state.totalPoints + points,
          totalMoneySaved: state.totalMoneySaved + moneySaved,
          weeklyMoneySaved: state.weeklyMoneySaved + moneySaved,
        });

        // Update streak
        updateDailyStreak(set, get);
      },

      // Visit a building
      visitBuilding: (buildingId: string) => {
        const state = get();
        
        if (state.buildingsVisited.includes(buildingId)) {
          return;
        }

        set({
          buildingsVisited: [...state.buildingsVisited, buildingId],
        });
      },

      // Complete a navigation route
      completeRoute: () => {
        const state = get();
        
        set({
          routesCompleted: state.routesCompleted + 1,
        });

        // Update streak
        updateDailyStreak(set, get);
      },

      // Reset weekly stats (called automatically on new week)
      resetWeeklyStats: () => {
        set({
          weeklyMoneySaved: 0,
          weekStartDate: new Date().toISOString(),
        });
      },

      // Reset daily quests (called automatically on new day)
      resetDailyQuests: () => {
        set({
          todayQuestsCompleted: [],
        });
      },

      // Reset all progress (for testing/demo)
      resetAllProgress: () => {
        set({
          treasuresCollected: [],
          questsCompleted: [],
          buildingsVisited: [],
          routesCompleted: 0,
          totalPoints: 0,
          totalMoneySaved: 0,
          weeklyMoneySaved: 0,
          dailyStreak: 0,
          lastPlayedDate: null,
          todayQuestsCompleted: [],
          weekStartDate: null,
        });
      },
    }),
    {
      name: 'ntu-game-storage', // localStorage key
      storage: createJSONStorage(() => localStorage),
    }
  )
);

/**
 * Helper: Update daily streak
 */
function updateDailyStreak(set: any, get: any) {
  const state = get();
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const lastPlayed = state.lastPlayedDate?.split('T')[0];

  if (lastPlayed === today) {
    // Already played today, don't update
    return;
  }

  // Check if yesterday
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  if (lastPlayed === yesterdayStr) {
    // Consecutive day!
    set({
      dailyStreak: state.dailyStreak + 1,
      lastPlayedDate: new Date().toISOString(),
    });
  } else if (!lastPlayed) {
    // First time playing
    set({
      dailyStreak: 1,
      lastPlayedDate: new Date().toISOString(),
    });
  } else {
    // Streak broken
    set({
      dailyStreak: 1,
      lastPlayedDate: new Date().toISOString(),
    });
  }
}

/**
 * Helper: Check and reset weekly stats if new week
 */
function checkAndResetWeekly(set: any, get: any) {
  const state = get();
  
  if (!state.weekStartDate) {
    // First time, initialize week
    set({
      weekStartDate: new Date().toISOString(),
    });
    return;
  }

  const weekStart = new Date(state.weekStartDate);
  const now = new Date();
  const daysDiff = Math.floor((now.getTime() - weekStart.getTime()) / (1000 * 60 * 60 * 24));

  if (daysDiff >= 7) {
    // New week started
    set({
      weeklyMoneySaved: 0,
      weekStartDate: new Date().toISOString(),
    });
  }
}

/**
 * Hook to get computed stats
 */
export function useGameStats() {
  const state = useGameStore();
  
  return {
    totalTreasures: state.treasuresCollected.length,
    totalQuests: state.questsCompleted.length,
    totalBuildings: state.buildingsVisited.length,
    totalRoutes: state.routesCompleted,
    totalPoints: state.totalPoints,
    totalMoneySaved: state.totalMoneySaved,
    weeklyMoneySaved: state.weeklyMoneySaved,
    dailyStreak: state.dailyStreak,
    todayQuestsCount: state.todayQuestsCompleted.length,
  };
}

/**
 * Hook to check if treasure is collected
 */
export function useIsTreasureCollected(treasureId: string): boolean {
  return useGameStore((state) => state.treasuresCollected.includes(treasureId));
}

/**
 * Hook to check if quest is completed
 */
export function useIsQuestCompleted(questId: string): boolean {
  return useGameStore((state) => state.questsCompleted.includes(questId));
}

/**
 * Hook to check if building is visited
 */
export function useIsBuildingVisited(buildingId: string): boolean {
  return useGameStore((state) => state.buildingsVisited.includes(buildingId));
}

