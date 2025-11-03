import { LuaTool, Data, env } from "lua-cli";
import { z } from "zod";
import { getNTUBuildingLocation, geocodeLocationGoogle, FALLBACK_LOCATIONS } from "../../services/google-geocoding.service";
import { getAvailableRooms } from "../../data/ntu-rooms";
import { SHUTTLE_STOPS, getNextArrivals } from "../../data/ntu-shuttles";
import { getGymEquipmentStatus, GYM_LOCATION } from "../../data/ntu-gym";
import { getEvents } from "../../data/ntu-events";
import { getChargingStations } from "../../data/ntu-charging";

// ==================== LOCATION TYPES ====================
interface Location {
  lat: number;
  lng: number;
  building?: string;
  floor?: string;
}

// ==================== TOOL 1: Find Available Rooms ====================
export class FindAvailableRoomsTool implements LuaTool {
  name = "find_available_rooms";
  description = "Find available study rooms and classrooms on campus right now using real NTU data. Returns rooms sorted by proximity to user's location.";
  
  inputSchema = z.object({
    building: z.string().describe("Building abbreviation or name (e.g., 'MAE', 'ABK', 'Arkwright')"),
    date: z.string().describe("Date to check availability (YYYY-MM-DD format)"),
    startTime: z.string().describe("Start time (HH:MM format, e.g., '09:00')"),
    endTime: z.string().describe("End time (HH:MM format, e.g., '11:00')"),
    campus: z.enum(['City', 'Clifton', 'Brack']).optional().describe("Campus to search"),
    userLocation: z.object({
      lat: z.number().describe("User's current latitude"),
      lng: z.number().describe("User's current longitude")
    }).optional().describe("User's current location for proximity sorting")
  });

  async execute(input: z.infer<typeof this.inputSchema>) {
    try {
      // Building name to ID mapping - ALL NTU buildings
      const buildingMap: Record<string, string> = {
        // City Campus
        'arkwright': 'ARK', 'ark': 'ARK',
        'belgrave centre': 'BEL', 'belgrave': 'BEL', 'bel': 'BEL',
        'belgrave pg': 'BELPG', 'belpg': 'BELPG',
        'bonington': 'BON', 'bon': 'BON',
        'cx esports': 'CFX', 'cx': 'CFX', 'cfx': 'CFX', 'esports': 'CFX',
        'chaucer': 'CHR', 'chr': 'CHR',
        'metronome': 'CMH', 'cmh': 'CMH',
        'design and digital arts': 'DDA', 'dda': 'DDA',
        'djanogly': 'DIC', 'dic': 'DIC',
        'digital media hub': 'DMH', 'dmh': 'DMH', 'media hub': 'DMH',
        'dryden': 'DRY', 'dry': 'DRY', 'dryden centre': 'DRY',
        'goldsmith': 'GTL', 'gtl': 'GTL',
        'lady djanogly': 'LDY', 'ldy': 'LDY',
        'maudslay': 'MAU', 'mau': 'MAU',
        'newton': 'NEW', 'new': 'NEW',
        'space2': 'SP2', 'sp2': 'SP2', 'space 2': 'SP2',
        'waverley': 'WAV', 'wav': 'WAV',
        
        // Clifton Campus
        'ada byron king': 'ABK', 'abk': 'ABK',
        'centre for effective learning': 'CEL', 'cel': 'CEL',
        'crime scene': 'CST', 'cst': 'CST',
        'teaching and learning': 'CTL', 'ctl': 'CTL',
        'erasmus darwin': 'ERD', 'erd': 'ERD', 'darwin': 'ERD',
        'health and allied professions': 'HEA', 'health': 'HEA', 'hea': 'HEA',
        'john clare': 'JOC', 'joc': 'JOC',
        'mary ann evans': 'MAE', 'mae': 'MAE',
        'new hall block': 'NHB', 'nhb': 'NHB', 'new hall': 'NHB',
        'pavilion': 'PAV', 'pav': 'PAV',
        
        // Brackenhurst Campus
        'workshops annex': 'APL', 'apl': 'APL',
        'animal unit annexe': 'AUA', 'aua': 'AUA',
        'animal unit classroom': 'AUC', 'auc': 'AUC', 'animal classroom': 'AUC',
        'bramley': 'BRM', 'brm': 'BRM',
        'skills hub': 'HFW', 'hfw': 'HFW',
        'orchard': 'ORC', 'orc': 'ORC', 'the orchard': 'ORC',
        
        // London Campus
        'confetti london': 'CFL', 'cfl': 'CFL', 'confetti': 'CFL',
        
        // Mansfield Campus
        'mansfield library': 'MLB', 'mlb': 'MLB',
        'university centre': 'MUC', 'muc': 'MUC',
        'teaching and learning centre': 'TLC', 'tlc': 'TLC',
      };

      const buildingId = buildingMap[input.building.toLowerCase()] || input.building.toUpperCase();

      // Get available rooms from static data
      const availableRooms = getAvailableRooms(buildingId, input.date, input.startTime, input.endTime);

      if (availableRooms.length === 0) {
        return {
          success: false,
          message: `No available rooms in ${buildingId} for the requested time`,
          locations: []
        };
      }

      // Get building location
      const buildingFullName = availableRooms[0].buildingName;
      const campusId = availableRooms[0].campus;
      const buildingLocation = await getNTUBuildingLocation(buildingFullName, campusId) 
                             || FALLBACK_LOCATIONS[buildingFullName]
                             || { lat: 52.9390, lng: -1.1845 };

      // Map rooms with locations
      let roomsWithLocation = availableRooms.map(room => ({
        ...room,
        location: buildingLocation
      }));

      // Calculate distances if user location provided
      if (input.userLocation) {
        roomsWithLocation = roomsWithLocation.map(room => ({
          ...room,
          distance: this.calculateDistance(input.userLocation!, room.location)
        })).sort((a, b) => (a.distance || 0) - (b.distance || 0));
      }

      const topRooms = roomsWithLocation.slice(0, 5);

      return {
        success: true,
        message: `Found ${availableRooms.length} available room(s) in ${buildingFullName}`,
        locations: topRooms.map(room => ({
          id: room.id,
          name: `${room.buildingName} - ${room.name}`,
          building: room.buildingName,
          capacity: room.capacity,
          facilities: room.facilities,
          type: room.type,
          location: room.location,
          openTime: room.openTime,
          closeTime: room.closeTime,
          distance: 'distance' in room ? Math.round(room.distance as number) : undefined
        })),
        route: input.userLocation ? {
          from: input.userLocation,
          to: buildingLocation
        } : undefined
      };
    } catch (error: any) {
      console.error('Error fetching rooms:', error);
      return {
        success: false,
        message: "Failed to fetch room availability",
        locations: []
      };
    }
  }

  private calculateDistance(from: { lat: number; lng: number }, to: { lat: number; lng: number }): number {
    // Haversine formula for distance calculation
    const R = 6371e3; // Earth's radius in meters
    const φ1 = from.lat * Math.PI / 180;
    const φ2 = to.lat * Math.PI / 180;
    const Δφ = (to.lat - from.lat) * Math.PI / 180;
    const Δλ = (to.lng - from.lng) * Math.PI / 180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c;
  }
}

// ==================== TOOL 2: Get Student Timetable ====================
export class GetStudentTimetableTool implements LuaTool {
  name = "get_student_timetable";
  description = "Get student's class schedule and provide directions to their next class. Requires student ID.";
  
  inputSchema = z.object({
    studentId: z.string().describe("Student ID number"),
    currentLocation: z.object({
      lat: z.number(),
      lng: z.number()
    }).optional().describe("Student's current location for route generation")
  });

  async execute(input: z.infer<typeof this.inputSchema>) {
    try {
      const now = new Date();
      const currentDay = now.toLocaleString('en-US', { weekday: 'long' });
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      const currentTime = currentHour * 60 + currentMinute; // Minutes since midnight

      // Real timetable - Johnmichael's schedule
      const weeklySchedule = [
        {
          day: "Tuesday",
          subject: "Systems Analysis & Design",
            time: "09:00 - 11:00",
          room: "(Clifton) Ada Byron King 010",
          building: "Ada Byron King",
          lecturer: "Nuno Rodrigues Amalio",
          type: "Lecture",
          moduleCode: "SOFT40091"
        },
        {
          day: "Tuesday",
          subject: "Systems Analysis & Design",
          time: "12:00 - 14:00",
          room: "(Clifton) Teaching and Learning Building P04",
          building: "Teaching and Learning Building",
          lecturer: "Nuno Rodrigues Amalio",
          type: "Seminar",
          moduleCode: "SOFT40091"
        },
        {
          day: "Tuesday",
          subject: "PG Computing Year Group Mtg",
          time: "14:00 - 15:00",
          room: "(Clifton) Health and Allied Professions Centre 204B",
          building: "Health and Allied Professions Centre",
          lecturer: "Neil Sculthorpe",
          type: "Tutorial",
          moduleCode: "COMP49111"
        },
        {
          day: "Wednesday",
          subject: "Fundamentals of SW Programming",
          time: "11:00 - 13:00",
          room: "(Clifton) Mary Ann Evans 215 IT Room",
          building: "Mary Ann Evans",
          lecturer: "Neil Sculthorpe",
          type: "Laboratory",
          moduleCode: "SOFT40121"
        },
        {
          day: "Wednesday",
          subject: "PG Computing Year Group Mtg",
          time: "13:00 - 14:00",
          room: "(Clifton) Teaching and Learning Building LT3 Lecture Theatre 3",
          building: "Teaching and Learning Building",
          lecturer: "Jess Jones",
          type: "Lecture - Employability",
          moduleCode: "COMP49111"
        },
        {
          day: "Thursday",
          subject: "Fundamentals of SW Programming",
          time: "14:00 - 17:00",
          room: "(Clifton) Mary Ann Evans 205 Specialist SST IT room",
          building: "Mary Ann Evans",
          lecturer: "Neil Sculthorpe",
          type: "Laboratory",
          moduleCode: "SOFT40121"
        }
      ];

      // Get today's classes
      const todayClasses = weeklySchedule.filter(c => c.day === currentDay);

      // Enrich with locations and status
      const enrichedClasses = await Promise.all(todayClasses.map(async (cls) => {
        const [startTime, endTime] = cls.time.split(' - ');
        const [startHour, startMinute] = startTime.split(':').map(Number);
        const [endHour, endMinute] = endTime.split(':').map(Number);
        
        const startMinutes = startHour * 60 + startMinute;
        const endMinutes = endHour * 60 + endMinute;

        const status = currentTime < startMinutes ? "upcoming" 
                     : currentTime < endMinutes ? "in-progress" 
                     : "completed";

        // Get building location
        const location = await getNTUBuildingLocation(cls.building, "Clifton") 
                      || FALLBACK_LOCATIONS[cls.building]
                      || { lat: 52.9390, lng: -1.1845 };

        return {
          ...cls,
          location,
          status,
          startMinutes,
          endMinutes
        };
      }));

      const nextClass = enrichedClasses.find(c => c.status === "upcoming" || c.status === "in-progress");

      return {
        success: true,
        student: {
          id: input.studentId,
          name: "Johnmichael"
        },
        today: currentDay,
        todayClasses: enrichedClasses,
        nextClass: nextClass ? {
          subject: nextClass.subject,
          time: nextClass.time,
          room: nextClass.room,
          lecturer: nextClass.lecturer,
          type: nextClass.type,
          moduleCode: nextClass.moduleCode,
          location: nextClass.location,
          route: input.currentLocation ? {
            from: input.currentLocation,
            to: nextClass.location
          } : undefined
        } : undefined,
        message: nextClass 
          ? `Your next class is ${nextClass.subject} (${nextClass.type}) at ${nextClass.time} in ${nextClass.room}`
          : "No more classes today!"
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || "Failed to fetch timetable"
      };
    }
  }
}

// ==================== TOOL 3: Find Gym Equipment ====================
export class FindGymEquipmentTool implements LuaTool {
  name = "find_gym_equipment";
  description = "Check availability of gym equipment at NTU Sports Center in real-time.";
  
  inputSchema = z.object({
    equipment: z.enum(['treadmill', 'bike', 'rowing_machine', 'weights', 'bench_press', 'all'])
      .describe("Type of equipment to check")
  });

  async execute(input: z.infer<typeof this.inputSchema>) {
    try {
      const allEquipment = getGymEquipmentStatus();

      const requestedEquipment = input.equipment === 'all' 
        ? allEquipment 
        : allEquipment.filter(e => e.type === input.equipment);

      if (requestedEquipment.length === 0) {
        return {
          success: false,
          message: "Equipment type not found",
          locations: []
        };
      }

      return {
        success: true,
        gym: "NTU Sports Center",
        location: GYM_LOCATION,
        locations: [{
          id: 'gym',
          name: 'NTU Sports Center',
          location: GYM_LOCATION
        }],
        lastUpdated: new Date().toLocaleTimeString(),
        equipment: requestedEquipment.map(e => ({
          type: e.type,
          total: e.total,
          available: e.available,
          inUse: e.total - e.available,
          availabilityPercent: Math.round((e.available / e.total) * 100),
          status: e.available / e.total > 0.5 ? 'available' : e.available > 0 ? 'limited' : 'busy',
          peakHours: e.peakHours
        })),
        message: requestedEquipment[0].available > 0
          ? `${requestedEquipment[0].available} ${requestedEquipment[0].type}(s) available now!`
          : "Equipment busy right now, try again soon"
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || "Failed to fetch gym equipment status"
      };
    }
  }
}

// ==================== TOOL 4: Get Shuttle Status ====================
export class GetShuttleStatusTool implements LuaTool {
  name = "get_shuttle_status";
  description = "Get real-time campus shuttle (NCTX) status, routes, and arrival times.";
  
  inputSchema = z.object({
    stopName: z.string().optional().describe("Specific shuttle stop name"),
    currentLocation: z.object({
      lat: z.number(),
      lng: z.number()
    }).optional().describe("User's location to find nearest stop")
  });

  async execute(input: z.infer<typeof this.inputSchema>) {
    try {
      let relevantStops = SHUTTLE_STOPS;
      
      if (input.stopName) {
        relevantStops = SHUTTLE_STOPS.filter(stop => 
          stop.name.toLowerCase().includes(input.stopName!.toLowerCase())
        );
      }

      if (relevantStops.length === 0) {
        return {
          success: false,
          message: "Couldn't find that shuttle stop",
          locations: []
        };
      }

      // Get arrivals for each stop
      const stopsWithArrivals = relevantStops.map(stop => {
        const arrivals = getNextArrivals(stop.id);
        return {
          ...stop,
          nextArrivals: arrivals
        };
      });

      // Check if any bus is arriving very soon (< 5 mins)
      const urgentArrival = stopsWithArrivals.find(stop => 
        stop.nextArrivals.some(arrival => arrival.arrivalMinutes <= 5)
      );

      let message = '';
      if (urgentArrival) {
        const nextBus = urgentArrival.nextArrivals.find(a => a.arrivalMinutes <= 5);
        if (nextBus && nextBus.arrivalMinutes <= 3) {
          message = `⚠️ HURRY! Bus arrives in ${nextBus.arrivalMinutes} minute(s) at ${urgentArrival.name}!`;
        } else if (nextBus) {
          message = `Bus arriving soon (${nextBus.arrivalMinutes} mins) at ${urgentArrival.name}`;
        }
      } else {
        message = `Next shuttle at ${stopsWithArrivals[0].name} in ${stopsWithArrivals[0].nextArrivals[0]?.arrivalMinutes || 0} minutes`;
      }

      return {
        success: true,
        service: "NTU Campus Shuttle (NCTX)",
        urgency: urgentArrival ? 'hurry' : 'normal',
        stops: stopsWithArrivals.map(stop => ({
          name: stop.name,
          location: stop.location,
          nextArrivals: stop.nextArrivals.map(arr => ({
            route: arr.route,
            destination: arr.destination,
            arrivalMinutes: arr.arrivalMinutes
          }))
        })),
        locations: stopsWithArrivals.map(stop => ({
          id: stop.id,
          name: stop.name,
          location: stop.location
        })),
        message
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || "Failed to fetch shuttle status"
      };
    }
  }
}

// ==================== TOOL 5: Find Nearby Events ====================
export class FindNearbyEventsTool implements LuaTool {
  name = "find_nearby_events";
  description = "Discover campus events happening near the user's location or at specific times.";
  
  inputSchema = z.object({
    userLocation: z.object({
      lat: z.number(),
      lng: z.number()
    }).optional(),
    category: z.enum(['all', 'academic', 'social', 'sports', 'career']).default('all'),
    timeframe: z.enum(['now', 'today', 'this_week']).default('today')
  });

  async execute(input: z.infer<typeof this.inputSchema>) {
    try {
      const events = getEvents(input.timeframe, input.category);

      if (events.length === 0) {
        return {
          success: false,
          message: "No events found matching your criteria",
          locations: []
        };
      }

      return {
        success: true,
        events: events.map(event => ({
          id: event.id,
          title: event.title,
          category: event.category,
          time: event.time,
          date: event.date,
          building: event.building,
          room: event.room,
          location: event.location,
          description: event.description,
          attendees: event.attendees,
          tags: event.tags
        })),
        locations: events.map(event => ({
          id: event.id,
          name: `${event.title} @ ${event.building}`,
          location: event.location
        })),
        totalEvents: events.length,
        message: `Found ${events.length} event(s) ${input.timeframe}`
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || "Failed to fetch events"
      };
    }
  }
}

// ==================== TOOL 6: Get Weather-Based Suggestions ====================
export class GetWeatherSuggestionsTool implements LuaTool {
  name = "get_weather_suggestions";
  description = "Get location suggestions based on current weather conditions (indoor vs outdoor).";
  
  inputSchema = z.object({
    userLocation: z.object({
      lat: z.number(),
      lng: z.number()
    }).optional()
  });

  async execute(input: z.infer<typeof this.inputSchema>) {
    try {
      // Mock weather data - in production, integrate with weather API
      const mockWeather = {
        condition: "rainy", // Can be: sunny, rainy, cloudy, cold
        temperature: 12,
        description: "Light rain",
        humidity: 85
      };

      const suggestions = mockWeather.condition === "rainy" || mockWeather.condition === "cold"
        ? {
          type: "indoor",
          locations: [
            {
              name: "Boots Library",
              reason: "Warm, quiet study space with cafe",
              location: { lat: 52.9583, lng: -1.1543 },
              amenities: ["Heating", "Cafe", "Study desks", "WiFi"]
            },
            {
              name: "Student Union Common Room",
              reason: "Social space with heating and food options",
              location: { lat: 52.9580, lng: -1.1540 },
              amenities: ["Heating", "Food court", "Sofas", "Games"]
            },
            {
              name: "Arkwright Building Atrium",
              reason: "Covered space with natural light",
              location: { lat: 52.9587, lng: -1.1538 },
              amenities: ["Covered", "Natural light", "Seating"]
            }
          ],
          weatherAdvice: `It's ${mockWeather.condition} (${mockWeather.temperature}°C). Stay dry and warm indoors! ☔`
        }
        : {
          type: "outdoor",
          locations: [
            {
              name: "Campus Green",
              reason: "Perfect weather for outdoor studying",
              location: { lat: 52.9588, lng: -1.1542 },
              amenities: ["Benches", "Trees", "Open space"]
            },
            {
              name: "Riverside Walk",
              reason: "Scenic study spot by the Trent",
              location: { lat: 52.9590, lng: -1.1560 },
              amenities: ["Benches", "River view", "Walking path"]
            }
          ],
          weatherAdvice: `Beautiful ${mockWeather.condition} weather (${mockWeather.temperature}°C)! Great day to study outside! ☀️`
        };

      return {
        success: true,
        weather: mockWeather,
        suggestions: suggestions,
        message: suggestions.weatherAdvice
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || "Failed to fetch weather suggestions"
      };
    }
  }
}

// ==================== TOOL 7: Find Charging Stations ====================
// ==================== TOOL 8: Get Directions to NTU Building ====================
export class GetDirectionsToLocationTool implements LuaTool {
  name = "get_directions_to_location";
  description = "Get directions to NTU campus buildings. Use when students ask 'take me to [building]', 'where is [building]', 'directions to [building]'.";
  
  inputSchema = z.object({
    destination: z.string().describe("NTU building name or abbreviation (e.g., 'Arkwright', 'MAE', 'Bonington', 'ABK')"),
    userLocation: z.object({
      lat: z.number(),
      lng: z.number()
    }).optional().describe("User's current location")
  });

  async execute(input: z.infer<typeof this.inputSchema>) {
    try {
      // Build precise search query for Google
      const searchQuery = `${input.destination} Building, Nottingham Trent University, Nottingham, UK`;

      // Use user's actual location for bias
      const bias = input.userLocation || { lat: 52.9585, lng: -1.1545 };

      // Search using Google Geocoding (more accurate)
      const results = await geocodeLocationGoogle(searchQuery, bias);

      if (!results || results.length === 0) {
        return {
          success: false,
          message: `Couldn't find "${input.destination}" at NTU. Try using the full building name.`,
          locations: []
        };
      }

      // Return single result with route
      const result = results[0];
      return {
        success: true,
        message: `Directions to ${result.name}`,
        locations: [{
          id: 'destination',
          name: result.name,
          building: result.name,
          location: { lat: result.lat, lng: result.lng },
          address: result.address
        }],
        route: input.userLocation ? {
          from: input.userLocation,
          to: { lat: result.lat, lng: result.lng }
        } : undefined
      };
    } catch (error: any) {
      console.error('Geocoding error:', error);
      return {
        success: false,
        message: "Failed to get directions",
        locations: []
      };
    }
  }
}

// ==================== TOOL 9: Find Charging Stations ====================
export class FindChargingStationsTool implements LuaTool {
  name = "find_charging_stations";
  description = "Find available charging stations for devices across campus.";
  
  inputSchema = z.object({
    userLocation: z.object({
      lat: z.number(),
      lng: z.number()
    }).optional().describe("User's current location for proximity sorting"),
    building: z.string().optional().describe("Specific building to search in")
  });

  async execute(input: z.infer<typeof this.inputSchema>) {
    try {
      let stations = getChargingStations();
      
      if (input.building) {
        stations = stations.filter(s => 
          s.buildingName.toLowerCase().includes(input.building!.toLowerCase()) ||
          s.buildingId.toLowerCase() === input.building!.toLowerCase()
        );
      }

      if (stations.length === 0) {
        return {
          success: false,
          message: "No charging stations found",
          locations: []
        };
      }

      // Sort by proximity if user location provided
      if (input.userLocation) {
        stations = stations.map(s => ({
          ...s,
          distance: this.calculateDistance(input.userLocation!, s.location)
        })).sort((a: any, b: any) => a.distance - b.distance);
      }

      return {
        success: true,
        stations: stations.map((station: any) => ({
          id: station.id,
          name: station.name,
          building: station.buildingName,
          floor: station.floor,
          location: station.location,
          totalPorts: station.totalPorts,
          availablePorts: station.availablePorts,
          availabilityPercent: Math.round((station.availablePorts / station.totalPorts) * 100),
          portTypes: station.portTypes,
          distance: station.distance ? Math.round(station.distance) : undefined
        })),
        locations: stations.map((station: any) => ({
          id: station.id,
          name: station.name,
          location: station.location
        })),
        totalStations: stations.length,
        availableNow: stations.filter(s => s.availablePorts > 0).length,
        message: stations.filter(s => s.availablePorts > 0).length > 0
          ? `Found ${stations.filter(s => s.availablePorts > 0).length} station(s) with available ports`
          : "All charging stations are currently busy"
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || "Failed to fetch charging station status"
      };
    }
  }

  private calculateDistance(from: { lat: number; lng: number }, to: { lat: number; lng: number }): number {
    const R = 6371e3;
    const φ1 = from.lat * Math.PI / 180;
    const φ2 = to.lat * Math.PI / 180;
    const Δφ = (to.lat - from.lat) * Math.PI / 180;
    const Δλ = (to.lng - from.lng) * Math.PI / 180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c;
  }
}

