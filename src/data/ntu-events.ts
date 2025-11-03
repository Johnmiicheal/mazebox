/**
 * NTU Campus Events Data
 */

export interface CampusEvent {
  id: string;
  title: string;
  category: 'academic' | 'social' | 'sports' | 'career';
  date: string;
  time: string;
  building: string;
  room: string;
  location: { lat: number; lng: number };
  description: string;
  attendees: number;
  tags: string[];
}

export const CAMPUS_EVENTS: CampusEvent[] = [
  {
    id: 'EVT_001',
    title: 'Career Fair 2025',
    category: 'career',
    date: '2025-11-15',
    time: '14:00 - 17:00',
    building: 'Student Union',
    room: 'Main Hall',
    location: { lat: 52.9580, lng: -1.1540 },
    description: 'Meet top employers and explore career opportunities',
    attendees: 150,
    tags: ['networking', 'careers', 'employers']
  },
  {
    id: 'EVT_002',
    title: 'AI & Machine Learning Workshop',
    category: 'academic',
    date: '2025-11-12',
    time: '15:00 - 16:30',
    building: 'Arkwright',
    room: 'Room 301',
    location: { lat: 52.9587, lng: -1.1538 },
    description: 'Hands-on workshop on building ML models',
    attendees: 45,
    tags: ['tech', 'workshop', 'AI']
  },
  {
    id: 'EVT_003',
    title: '5-a-side Football Tournament',
    category: 'sports',
    date: '2025-11-13',
    time: '18:00 - 20:00',
    building: 'Sports Center',
    room: 'Indoor Pitch',
    location: { lat: 52.9595, lng: -1.1555 },
    description: 'Weekly 5-a-side tournament - all levels welcome!',
    attendees: 30,
    tags: ['sports', 'football', 'social']
  },
  {
    id: 'EVT_004',
    title: 'Freshers Social Night',
    category: 'social',
    date: '2025-11-14',
    time: '19:00 - 23:00',
    building: 'Student Union',
    room: 'Main Hall',
    location: { lat: 52.9580, lng: -1.1540 },
    description: 'Meet new friends and have fun!',
    attendees: 200,
    tags: ['social', 'freshers', 'party']
  },
  {
    id: 'EVT_005',
    title: 'Programming Competition',
    category: 'academic',
    date: '2025-11-16',
    time: '10:00 - 16:00',
    building: 'Mary Ann Evans',
    room: '215 IT Room',
    location: { lat: 52.9390, lng: -1.1845 },
    description: 'Annual coding competition with prizes',
    attendees: 60,
    tags: ['coding', 'competition', 'tech']
  }
];

/**
 * Get events filtered by timeframe and category
 */
export function getEvents(
  timeframe: 'now' | 'today' | 'this_week' = 'today',
  category: 'all' | 'academic' | 'social' | 'sports' | 'career' = 'all'
): CampusEvent[] {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  
  let filtered = CAMPUS_EVENTS;

  // Filter by category
  if (category !== 'all') {
    filtered = filtered.filter(e => e.category === category);
  }

  // Filter by timeframe
  if (timeframe === 'today') {
    filtered = filtered.filter(e => e.date === today);
  } else if (timeframe === 'this_week') {
    const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    filtered = filtered.filter(e => {
      const eventDate = new Date(e.date);
      return eventDate >= now && eventDate <= weekFromNow;
    });
  }

  return filtered;
}

