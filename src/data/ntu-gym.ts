/**
 * NTU Sports Center Gym Equipment Data
 */

export interface GymEquipment {
  type: string;
  total: number;
  available: number;
  peakHours: string;
}

/**
 * Get current gym equipment availability (simulated real-time)
 */
export function getGymEquipmentStatus(): GymEquipment[] {
  const hour = new Date().getHours();
  
  // Peak hours: 17:00-19:00 (5pm-7pm)
  const isPeakTime = hour >= 17 && hour < 19;
  const isQuietTime = hour < 9 || hour > 20;

  return [
    {
      type: 'treadmill',
      total: 12,
      available: isPeakTime ? 3 : isQuietTime ? 10 : 6,
      peakHours: '17:00-19:00'
    },
    {
      type: 'bike',
      total: 15,
      available: isPeakTime ? 5 : isQuietTime ? 13 : 8,
      peakHours: '12:00-14:00, 17:00-19:00'
    },
    {
      type: 'rowing_machine',
      total: 6,
      available: isPeakTime ? 2 : isQuietTime ? 5 : 4,
      peakHours: '17:00-19:00'
    },
    {
      type: 'weights',
      total: 20,
      available: isPeakTime ? 8 : isQuietTime ? 18 : 12,
      peakHours: '16:00-20:00'
    },
    {
      type: 'bench_press',
      total: 4,
      available: isPeakTime ? 1 : isQuietTime ? 4 : 2,
      peakHours: '17:00-19:00'
    }
  ];
}

export const GYM_LOCATION = { lat: 52.9595, lng: -1.1555 };

