/**
 * Quest System Data
 * Includes exploration, navigation, and financial responsibility quests
 */

export type QuestType = 'collect' | 'visit' | 'navigate' | 'financial';
export type QuestDifficulty = 'easy' | 'medium' | 'hard';

export interface Quest {
  id: string;
  type: QuestType;
  title: string;
  description: string;
  requirements: {
    treasureIds?: string[];
    buildingIds?: string[];
    count?: number;
    campus?: string;
  };
  reward: number; // Points
  moneySaved?: number; // £ saved (for financial quests)
  difficulty: QuestDifficulty;
  icon: string; // lucide-react icon name
  category: string;
  aiHint?: string; // What AI should say when quest is completed
}

export const DAILY_QUESTS: Quest[] = [
  // ============ EXPLORATION QUESTS ============
  {
    id: 'treasure-hunter-3',
    type: 'collect',
    title: 'Treasure Hunter',
    description: 'Find and collect 3 treasures anywhere on campus',
    requirements: { count: 3 },
    reward: 100,
    difficulty: 'medium',
    icon: 'Trophy',
    category: 'Exploration',
    aiHint: 'Amazing work! You\'re becoming a true campus explorer. Keep hunting!',
  },
  {
    id: 'clifton-explorer',
    type: 'visit',
    title: 'Clifton Campus Explorer',
    description: 'Visit 3 different buildings on Clifton Campus',
    requirements: {
      buildingIds: ['MAE', 'PAV', 'ABK', 'ERD', 'HEA'],
      count: 3,
      campus: 'Clifton',
    },
    reward: 75,
    difficulty: 'easy',
    icon: 'MapPin',
    category: 'Exploration',
    aiHint: 'Great exploration! Clifton Campus has so much to offer. You\'re getting to know it well!',
  },
  {
    id: 'city-campus-tour',
    type: 'visit',
    title: 'City Campus Tour',
    description: 'Discover 4 buildings in the City Campus area',
    requirements: {
      buildingIds: ['NEW', 'BON', 'ARK', 'DIC', 'GTL'],
      count: 4,
      campus: 'City',
    },
    reward: 100,
    difficulty: 'medium',
    icon: 'Building2',
    category: 'Exploration',
    aiHint: 'You\'re mastering the City Campus! Each building has its own unique history.',
  },
  {
    id: 'rare-collector',
    type: 'collect',
    title: 'Rare Item Collector',
    description: 'Collect 1 rare or better treasure',
    requirements: { count: 1 },
    reward: 50,
    difficulty: 'easy',
    icon: 'Sparkles',
    category: 'Exploration',
    aiHint: 'Excellent find! Rare treasures are truly special. Keep your eyes open for legendary items!',
  },

  // ============ NAVIGATION QUESTS ============
  {
    id: 'first-route',
    type: 'navigate',
    title: 'First Steps',
    description: 'Complete your first navigation route',
    requirements: { count: 1 },
    reward: 50,
    difficulty: 'easy',
    icon: 'Navigation',
    category: 'Navigation',
    aiHint: 'Well done! You\'re learning to navigate campus like a pro.',
  },
  {
    id: 'cross-campus-journey',
    type: 'navigate',
    title: 'Cross-Campus Journey',
    description: 'Navigate from City to Clifton campus (or vice versa)',
    requirements: { count: 1 },
    reward: 150,
    difficulty: 'hard',
    icon: 'Route',
    category: 'Navigation',
    aiHint: 'Impressive journey! You\'ve mastered cross-campus navigation.',
  },

  // ============ FINANCIAL RESPONSIBILITY QUESTS ============
  {
    id: 'daily-save-5',
    type: 'financial',
    title: 'Save £5 Today',
    description: 'Skip an impulse purchase and save your money for something important',
    requirements: {},
    reward: 50,
    moneySaved: 5,
    difficulty: 'easy',
    icon: 'PiggyBank',
    category: 'Financial',
    aiHint: 'Brilliant! £5 saved today is £35/week or £150/month. You\'re building great habits!',
  },
  {
    id: 'pack-lunch',
    type: 'financial',
    title: 'Pack Your Own Lunch',
    description: 'Bring lunch from home instead of buying on campus',
    requirements: {},
    reward: 75,
    moneySaved: 6,
    difficulty: 'medium',
    icon: 'UtensilsCrossed',
    category: 'Financial',
    aiHint: 'Smart choice! Packing lunch saves £6 today. That\'s £30/week or £120/month!',
  },
  {
    id: 'free-water',
    type: 'financial',
    title: 'Refill, Don\'t Buy',
    description: 'Use a water fountain instead of buying bottled drinks',
    requirements: {
      buildingIds: ['PAV', 'NEW', 'MAE'],
    },
    reward: 30,
    moneySaved: 2,
    difficulty: 'easy',
    icon: 'Droplet',
    category: 'Financial',
    aiHint: 'Eco-friendly and wallet-friendly! £2 saved adds up fast.',
  },
  {
    id: 'student-discount',
    type: 'financial',
    title: 'Smart Spender',
    description: 'Use your student discount at a campus café or shop',
    requirements: {
      buildingIds: ['PAV', 'NEW'],
    },
    reward: 40,
    moneySaved: 3,
    difficulty: 'easy',
    icon: 'Percent',
    category: 'Financial',
    aiHint: 'Your student discount is money in your pocket! £3 saved with one purchase.',
  },
  {
    id: 'walk-dont-uber',
    type: 'financial',
    title: 'Walk It Out',
    description: 'Walk to campus instead of taking a taxi or Uber',
    requirements: {},
    reward: 100,
    moneySaved: 8,
    difficulty: 'medium',
    icon: 'Footprints',
    category: 'Financial',
    aiHint: 'Excellent! £8 saved on transport. Plus you got some exercise!',
  },
  {
    id: 'library-not-cafe',
    type: 'financial',
    title: 'Library Study Session',
    description: 'Study in the library instead of a paid café',
    requirements: {
      buildingIds: ['NEW', 'MLB'],
    },
    reward: 60,
    moneySaved: 4,
    difficulty: 'easy',
    icon: 'BookOpen',
    category: 'Financial',
    aiHint: 'Free study space = more money saved! £4 today can be £20/week.',
  },
  {
    id: 'cook-dont-order',
    type: 'financial',
    title: 'Home Chef',
    description: 'Cook dinner at home instead of ordering takeaway',
    requirements: {},
    reward: 120,
    moneySaved: 10,
    difficulty: 'hard',
    icon: 'ChefHat',
    category: 'Financial',
    aiHint: 'Amazing! £10 saved tonight. Do this 3x a week and save £120/month!',
  },
  {
    id: 'free-campus-events',
    type: 'financial',
    title: 'Campus Entertainment',
    description: 'Attend a free campus event instead of paid entertainment',
    requirements: {},
    reward: 80,
    moneySaved: 15,
    difficulty: 'medium',
    icon: 'PartyPopper',
    category: 'Financial',
    aiHint: 'Brilliant choice! Free events are just as fun, and you saved £15!',
  },
];

/**
 * Get quest by ID
 */
export function getQuestById(id: string): Quest | undefined {
  return DAILY_QUESTS.find(q => q.id === id);
}

/**
 * Get quests by type
 */
export function getQuestsByType(type: QuestType): Quest[] {
  return DAILY_QUESTS.filter(q => q.type === type);
}

/**
 * Get quests by category
 */
export function getQuestsByCategory(category: string): Quest[] {
  return DAILY_QUESTS.filter(q => q.category === category);
}

/**
 * Quest category configuration
 */
export const QUEST_CATEGORIES = {
  Exploration: {
    color: 'pink',
    icon: 'Map',
    description: 'Discover campus locations and treasures',
  },
  Navigation: {
    color: 'pink',
    icon: 'Navigation',
    description: 'Master campus navigation',
  },
  Financial: {
    color: 'green',
    icon: 'PiggyBank',
    description: 'Build smart money habits',
  },
};

/**
 * Difficulty configuration
 */
export const DIFFICULTY_CONFIG: Record<QuestDifficulty, {
  color: string;
  label: string;
  multiplier: number;
}> = {
  easy: {
    color: 'text-green-400',
    label: 'Easy',
    multiplier: 1,
  },
  medium: {
    color: 'text-yellow-400',
    label: 'Medium',
    multiplier: 1.5,
  },
  hard: {
    color: 'text-red-400',
    label: 'Hard',
    multiplier: 2,
  },
};

