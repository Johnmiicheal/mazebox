/**
 * Treasure Hunt Data
 * Links to NTU buildings for AR treasure collection
 */

export type TreasureRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface Treasure {
  id: string;
  name: string;
  buildingId: string; // Links to NTU_BUILDINGS
  position: {
    lat: number;
    lng: number;
  };
  modelUrl: string; // Path to GLTF/GLB model
  rarity: TreasureRarity;
  points: number;
  flavorText: string; // For AI responses
  description: string;
}

export const TREASURES: Treasure[] = [
  // All treasures located in MAE Building (demo room setup)
  // Coordinates are slightly offset to show different positions on map
  // In practice, QR codes will be placed around a single room
  
  {
    id: 'crystal',
    name: 'Engineering Wisdom Crystal',
    buildingId: 'MAE',
    position: { lat: 52.9581, lng: -1.1853 }, // North corner
    modelUrl: '/models/Crystal.glb',
    rarity: 'epic',
    points: 150,
    flavorText: 'Ancient knowledge of mechanical engineering flows through this crystal',
    description: 'A shimmering crystal hidden in the north corner, pulsing with wisdom.',
  },
  {
    id: 'crown',
    name: 'Royal Crown of Excellence',
    buildingId: 'MAE',
    position: { lat: 52.9582, lng: -1.1853 }, // West corner
    modelUrl: '/models/Crown.glb',
    rarity: 'legendary',
    points: 200,
    flavorText: 'Only the most dedicated students can claim this royal treasure',
    description: 'This legendary crown symbolizes academic excellence and achievement.',
  },
  {
    id: 'chest-gold',
    name: 'Golden Fortune Chest',
    buildingId: 'MAE',
    position: { lat: 52.9580, lng: -1.1854 }, // East corner
    modelUrl: '/models/Chest Gold.glb',
    rarity: 'epic',
    points: 150,
    flavorText: 'A chest filled with golden opportunities for success',
    description: 'A gleaming golden chest that holds the secrets to financial wisdom.',
  },
  {
    id: 'gem-green',
    name: 'Emerald of Sustainability',
    buildingId: 'MAE',
    position: { lat: 52.9582, lng: -1.1854 }, // Back corner
    modelUrl: '/models/Gem Green.glb',
    rarity: 'rare',
    points: 100,
    flavorText: 'This emerald gem promotes eco-friendly choices and sustainability',
    description: 'A vibrant green gem that connects you to sustainable living.',
  },
  {
    id: 'jewel',
    name: 'Jewel of Innovation',
    buildingId: 'MAE',
    position: { lat: 52.9581, lng: -1.1852 }, // Center-left
    modelUrl: '/models/Jewel.glb',
    rarity: 'rare',
    points: 100,
    flavorText: 'A precious jewel representing breakthrough ideas',
    description: 'This radiant jewel inspires innovative thinking and creativity.',
  },
  {
    id: 'mineral',
    name: 'Rare Earth Mineral',
    buildingId: 'MAE',
    position: { lat: 52.9581, lng: -1.1854 }, // Center-right
    modelUrl: '/models/Mineral.glb',
    rarity: 'common',
    points: 50,
    flavorText: 'A humble mineral with extraordinary potential',
    description: 'Simple yet valuable, this mineral represents foundational knowledge.',
  },
  {
    id: 'treasure-chest',
    name: 'Ancient Treasure Chest',
    buildingId: 'MAE',
    position: { lat: 52.9580, lng: -1.1852 }, // South corner
    modelUrl: '/models/Treasure chest.glb',
    rarity: 'rare',
    points: 100,
    flavorText: 'An ancient chest that has witnessed generations of students',
    description: 'This mysterious chest holds treasures from the past.',
  },
  {
    id: 'trophy',
    name: 'Victory Trophy',
    buildingId: 'MAE',
    position: { lat: 52.9580, lng: -1.1853 }, // Center
    modelUrl: '/models/Trophy.glb',
    rarity: 'epic',
    points: 150,
    flavorText: 'The ultimate symbol of campus achievement',
    description: 'A gleaming trophy awarded to the most dedicated treasure hunters.',
  },
];

/**
 * Get treasure by ID
 */
export function getTreasureById(id: string): Treasure | undefined {
  return TREASURES.find(t => t.id === id);
}

/**
 * Get treasures by building ID
 */
export function getTreasuresByBuilding(buildingId: string): Treasure[] {
  return TREASURES.filter(t => t.buildingId === buildingId);
}

/**
 * Get treasures by rarity
 */
export function getTreasuresByRarity(rarity: TreasureRarity): Treasure[] {
  return TREASURES.filter(t => t.rarity === rarity);
}

/**
 * Rarity configuration
 */
export const RARITY_CONFIG: Record<TreasureRarity, {
  color: string;
  gradient: string;
  textColor: string;
  label: string;
}> = {
  common: {
    color: '#a78bfa', // purple-400
    gradient: 'from-purple-500 to-purple-700',
    textColor: 'text-purple-400',
    label: 'Common',
  },
  rare: {
    color: '#60a5fa', // blue-400
    gradient: 'from-blue-500 to-blue-700',
    textColor: 'text-blue-400',
    label: 'Rare',
  },
  epic: {
    color: '#a855f7', // purple-500
    gradient: 'from-purple-600 to-pink-600',
    textColor: 'text-purple-500',
    label: 'Epic',
  },
  legendary: {
    color: '#fbbf24', // amber-400
    gradient: 'from-yellow-500 to-orange-600',
    textColor: 'text-amber-400',
    label: 'Legendary',
  },
};

