/**
 * NTU Room Database
 * Static data for room availability demo
 */

export interface Room {
  id: string;
  name: string;
  buildingId: string;
  buildingName: string;
  campus: 'City' | 'Clifton' | 'Brack' | 'London' | 'Mansfield';
  capacity: number;
  facilities: string[];
  openTime: string; // HH:MM
  closeTime: string; // HH:MM
  type: 'lecture' | 'seminar' | 'lab' | 'study' | 'computer';
}

export const NTU_ROOMS: Room[] = [
  // City Campus - Arkwright
  { id: 'ARK_101', name: 'Room 101', buildingId: 'ARK', buildingName: 'Arkwright', campus: 'City', capacity: 30, facilities: ['Projector', 'Whiteboard', 'Power outlets'], openTime: '08:00', closeTime: '18:00', type: 'seminar' },
  { id: 'ARK_201', name: 'Room 201', buildingId: 'ARK', buildingName: 'Arkwright', campus: 'City', capacity: 50, facilities: ['Projector', 'Sound system', 'Tiered seating'], openTime: '08:00', closeTime: '20:00', type: 'lecture' },
  { id: 'ARK_LAB1', name: 'Lab 1', buildingId: 'ARK', buildingName: 'Arkwright', campus: 'City', capacity: 25, facilities: ['Computers', 'Printers', 'Software'], openTime: '07:00', closeTime: '22:00', type: 'computer' },
  
  // City Campus - Newton
  { id: 'NEW_LT1', name: 'Lecture Theatre 1', buildingId: 'NEW', buildingName: 'Newton', campus: 'City', capacity: 120, facilities: ['Projector', 'Sound system', 'Tiered seating'], openTime: '08:00', closeTime: '18:00', type: 'lecture' },
  { id: 'NEW_LT5', name: 'Lecture Theatre 5', buildingId: 'NEW', buildingName: 'Newton', campus: 'City', capacity: 80, facilities: ['Projector', 'Whiteboard'], openTime: '09:00', closeTime: '19:00', type: 'lecture' },
  { id: 'NEW_SR1', name: 'Study Room 1', buildingId: 'NEW', buildingName: 'Newton', campus: 'City', capacity: 15, facilities: ['Whiteboard', 'Power outlets'], openTime: '07:00', closeTime: '21:00', type: 'study' },
  
  // City Campus - Bonington
  { id: 'BON_101', name: 'Studio 101', buildingId: 'BON', buildingName: 'Bonington', campus: 'City', capacity: 25, facilities: ['Art supplies', 'Natural light', 'Storage'], openTime: '08:00', closeTime: '20:00', type: 'study' },
  { id: 'BON_GALLERY', name: 'Gallery Space', buildingId: 'BON', buildingName: 'Bonington', campus: 'City', capacity: 40, facilities: ['Exhibition space', 'Lighting'], openTime: '09:00', closeTime: '17:00', type: 'seminar' },
  
  // City Campus - Chaucer
  { id: 'CHR_SR1', name: 'Study Room 1', buildingId: 'CHR', buildingName: 'Chaucer', campus: 'City', capacity: 20, facilities: ['Whiteboard', 'Power outlets', 'Windows'], openTime: '07:00', closeTime: '21:00', type: 'study' },
  { id: 'CHR_SR2', name: 'Study Room 2', buildingId: 'CHR', buildingName: 'Chaucer', campus: 'City', capacity: 15, facilities: ['Whiteboard', 'Quiet zone'], openTime: '07:00', closeTime: '21:00', type: 'study' },
  
  // Clifton Campus - Ada Byron King
  { id: 'ABK_010', name: 'Room 010', buildingId: 'ABK', buildingName: 'Ada Byron King', campus: 'Clifton', capacity: 35, facilities: ['Projector', 'Whiteboard', 'Power outlets'], openTime: '08:00', closeTime: '18:00', type: 'lecture' },
  { id: 'ABK_201', name: 'Room 201', buildingId: 'ABK', buildingName: 'Ada Byron King', campus: 'Clifton', capacity: 40, facilities: ['Projector', 'Sound system'], openTime: '08:00', closeTime: '20:00', type: 'seminar' },
  { id: 'ABK_LAB', name: 'Computer Lab', buildingId: 'ABK', buildingName: 'Ada Byron King', campus: 'Clifton', capacity: 30, facilities: ['Computers', 'Printers', 'Software'], openTime: '07:00', closeTime: '22:00', type: 'computer' },
  
  // Clifton Campus - Mary Ann Evans
  { id: 'MAE_215', name: '215 IT Room', buildingId: 'MAE', buildingName: 'Mary Ann Evans', campus: 'Clifton', capacity: 25, facilities: ['Computers', 'Dual monitors', 'Software'], openTime: '07:00', closeTime: '22:00', type: 'computer' },
  { id: 'MAE_205', name: '205 Specialist SST IT room', buildingId: 'MAE', buildingName: 'Mary Ann Evans', campus: 'Clifton', capacity: 30, facilities: ['High-spec PCs', 'Software', 'Printers'], openTime: '07:00', closeTime: '22:00', type: 'lab' },
  { id: 'MAE_SR1', name: 'Study Room 1', buildingId: 'MAE', buildingName: 'Mary Ann Evans', campus: 'Clifton', capacity: 12, facilities: ['Whiteboard', 'Power outlets', 'Quiet zone'], openTime: '07:00', closeTime: '21:00', type: 'study' },
  { id: 'MAE_SR2', name: 'Study Room 2', buildingId: 'MAE', buildingName: 'Mary Ann Evans', campus: 'Clifton', capacity: 15, facilities: ['Whiteboard', 'Power outlets'], openTime: '08:00', closeTime: '20:00', type: 'study' },
  
  // Clifton Campus - Teaching and Learning Building
  { id: 'CTL_P04', name: 'P04', buildingId: 'CTL', buildingName: 'Teaching and Learning Building', campus: 'Clifton', capacity: 30, facilities: ['Projector', 'Whiteboard', 'Tables'], openTime: '08:00', closeTime: '18:00', type: 'seminar' },
  { id: 'CTL_LT3', name: 'LT3 Lecture Theatre 3', buildingId: 'CTL', buildingName: 'Teaching and Learning Building', campus: 'Clifton', capacity: 100, facilities: ['Projector', 'Sound system', 'Tiered seating'], openTime: '08:00', closeTime: '19:00', type: 'lecture' },
  { id: 'CTL_SR1', name: 'Study Room 1', buildingId: 'CTL', buildingName: 'Teaching and Learning Building', campus: 'Clifton', capacity: 20, facilities: ['Whiteboard', 'Power outlets'], openTime: '07:00', closeTime: '21:00', type: 'study' },
  
  // Clifton Campus - Health and Allied Professions Centre
  { id: 'HEA_204B', name: '204B', buildingId: 'HEA', buildingName: 'Health and Allied Professions Centre', campus: 'Clifton', capacity: 25, facilities: ['Projector', 'Whiteboard', 'Clinical equipment'], openTime: '08:00', closeTime: '18:00', type: 'seminar' },
  { id: 'HEA_SR1', name: 'Study Room 1', buildingId: 'HEA', buildingName: 'Health and Allied Professions Centre', campus: 'Clifton', capacity: 15, facilities: ['Whiteboard', 'Medical models'], openTime: '08:00', closeTime: '20:00', type: 'study' },
  
  // Clifton Campus - Erasmus Darwin
  { id: 'ERD_101', name: 'Room 101', buildingId: 'ERD', buildingName: 'Erasmus Darwin', campus: 'Clifton', capacity: 35, facilities: ['Projector', 'Whiteboard'], openTime: '08:00', closeTime: '18:00', type: 'lecture' },
  { id: 'ERD_LAB', name: 'Science Lab', buildingId: 'ERD', buildingName: 'Erasmus Darwin', campus: 'Clifton', capacity: 20, facilities: ['Lab equipment', 'Safety gear', 'Workstations'], openTime: '09:00', closeTime: '17:00', type: 'lab' },
  
  // Clifton Campus - John Clare
  { id: 'JOC_LT', name: 'Lecture Theatre', buildingId: 'JOC', buildingName: 'John Clare', campus: 'Clifton', capacity: 150, facilities: ['Projector', 'Sound system', 'Tiered seating', 'Recording'], openTime: '08:00', closeTime: '20:00', type: 'lecture' },
];

/**
 * Get available rooms for a building at a specific time
 */
export function getAvailableRooms(
  buildingId: string,
  date: string,
  startTime: string,
  endTime: string
): Room[] {
  // Filter rooms by building
  const buildingRooms = NTU_ROOMS.filter(room => room.buildingId === buildingId);
  
  if (buildingRooms.length === 0) {
    return [];
  }

  // Parse times
  const [startHour, startMin] = startTime.split(':').map(Number);
  const [endHour, endMin] = endTime.split(':').map(Number);
  const requestStart = startHour * 60 + startMin;
  const requestEnd = endHour * 60 + endMin;

  // Filter by room opening hours
  return buildingRooms.filter(room => {
    const [openHour, openMin] = room.openTime.split(':').map(Number);
    const [closeHour, closeMin] = room.closeTime.split(':').map(Number);
    const roomOpen = openHour * 60 + openMin;
    const roomClose = closeHour * 60 + closeMin;

    // Room must be open during requested time
    return requestStart >= roomOpen && requestEnd <= roomClose;
  });
}

