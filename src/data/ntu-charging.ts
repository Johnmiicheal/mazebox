/**
 * NTU Charging Stations Data
 */

export interface ChargingStation {
  id: string;
  name: string;
  buildingId: string;
  buildingName: string;
  floor: string;
  location: { lat: number; lng: number };
  totalPorts: number;
  availablePorts: number;
  portTypes: string[];
}

/**
 * Get charging station availability (simulated real-time)
 */
export function getChargingStations(): ChargingStation[] {
  const hour = new Date().getHours();
  const isBusy = hour >= 12 && hour < 18; // Busy during day

  return [
    {
      id: 'CHARGE_ARK',
      name: 'Arkwright Building - Cafe Area',
      buildingId: 'ARK',
      buildingName: 'Arkwright',
      floor: '1',
      location: { lat: 52.9587, lng: -1.1538 },
      totalPorts: 8,
      availablePorts: isBusy ? 2 : 6,
      portTypes: ['USB-A', 'USB-C']
    },
    {
      id: 'CHARGE_MAE',
      name: 'Mary Ann Evans - Study Area',
      buildingId: 'MAE',
      buildingName: 'Mary Ann Evans',
      floor: '2',
      location: { lat: 52.9390, lng: -1.1845 },
      totalPorts: 10,
      availablePorts: isBusy ? 3 : 8,
      portTypes: ['USB-A', 'USB-C', 'UK Plug']
    },
    {
      id: 'CHARGE_ABK',
      name: 'Ada Byron King - Silent Study Zone',
      buildingId: 'ABK',
      buildingName: 'Ada Byron King',
      floor: '1',
      location: { lat: 52.9395, lng: -1.1855 },
      totalPorts: 10,
      availablePorts: isBusy ? 5 : 9,
      portTypes: ['USB-A', 'USB-C', 'UK Plug']
    },
    {
      id: 'CHARGE_NEW',
      name: 'Newton Building - Library',
      buildingId: 'NEW',
      buildingName: 'Newton',
      floor: 'Ground',
      location: { lat: 52.9575, lng: -1.1548 },
      totalPorts: 12,
      availablePorts: isBusy ? 4 : 10,
      portTypes: ['USB-A', 'USB-C', 'UK Plug', 'Wireless charging']
    }
  ];
}

