/**
 * NTU Campus Shuttle Data
 * NCTX bus routes and schedules
 */

export interface ShuttleStop {
  id: string;
  name: string;
  location: { lat: number; lng: number };
  routes: string[];
}

export interface ShuttleArrival {
  route: string;
  destination: string;
  arrivalMinutes: number; // Minutes from now
}

export const SHUTTLE_STOPS: ShuttleStop[] = [
  {
    id: 'CITY_MAIN',
    name: 'City Campus Main Stop',
    location: { lat: 52.9585, lng: -1.1545 },
    routes: ['City-Clifton Loop', 'City-Brackenhurst']
  },
  {
    id: 'NEWTON',
    name: 'Newton Building Stop',
    location: { lat: 52.9577, lng: -1.1550 },
    routes: ['City-Clifton Loop']
  },
  {
    id: 'CLIFTON_MAIN',
    name: 'Clifton Campus Main',
    location: { lat: 52.9385, lng: -1.1850 },
    routes: ['City-Clifton Loop', 'Clifton Internal']
  },
  {
    id: 'SPORTS_CENTER',
    name: 'Sports Center Stop',
    location: { lat: 52.9595, lng: -1.1557 },
    routes: ['City Internal Loop']
  }
];

/**
 * Get next shuttle arrivals for a stop (simulated real-time)
 */
export function getNextArrivals(stopId: string): ShuttleArrival[] {
  const currentMinute = new Date().getMinutes();
  
  // Simulate arrival times based on routes
  const schedules: Record<string, ShuttleArrival[]> = {
    'CITY_MAIN': [
      { route: 'City-Clifton Loop', destination: 'Clifton Campus', arrivalMinutes: (15 - (currentMinute % 15)) },
      { route: 'City-Brackenhurst', destination: 'Brackenhurst Campus', arrivalMinutes: (30 - (currentMinute % 30)) }
    ],
    'NEWTON': [
      { route: 'City-Clifton Loop', destination: 'Clifton Campus', arrivalMinutes: (15 - (currentMinute % 15)) + 2 }
    ],
    'CLIFTON_MAIN': [
      { route: 'City-Clifton Loop', destination: 'City Campus', arrivalMinutes: (15 - (currentMinute % 15)) },
      { route: 'Clifton Internal', destination: 'Sports Center', arrivalMinutes: (10 - (currentMinute % 10)) }
    ],
    'SPORTS_CENTER': [
      { route: 'City Internal Loop', destination: 'City Campus Main', arrivalMinutes: (20 - (currentMinute % 20)) }
    ]
  };

  return schedules[stopId] || [];
}

