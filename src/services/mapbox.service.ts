import { env } from 'lua-cli';

/**
 * Mapbox Geocoding Service
 * Uses Mapbox Geocoding API directly via fetch
 */
  
const MAPBOX_ACCESS_TOKEN = env('MAPBOX_ACCESS_TOKEN');
  
if (!MAPBOX_ACCESS_TOKEN) {
  console.warn('⚠️ MAPBOX_ACCESS_TOKEN not set - location search will be limited');
}

/**
 * Geocode a location using Mapbox API
 */
export async function geocodeLocation(
  query: string,
  proximity?: [number, number], // [lng, lat]
  country?: string, // ISO country code
  limit: number = 5
): Promise<Array<{ lat: number; lng: number; name: string; address: string }>> {
  if (!MAPBOX_ACCESS_TOKEN) {
    console.warn('Mapbox token not available');
    return [];
  }

  try {
    const encodedQuery = encodeURIComponent(query);
    const proximityParam = proximity ? `&proximity=${proximity[0]},${proximity[1]}` : '';
    const countryParam = country ? `&country=${country}` : '&country=GB'; // Default to UK
    
    // Use more precise types for better building matching
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodedQuery}.json?access_token=${MAPBOX_ACCESS_TOKEN}&limit=${limit}${proximityParam}${countryParam}&types=poi,address`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      console.error('Mapbox API error:', response.statusText);
      return [];
    }

    const data = await response.json();
    
    if (!data.features || data.features.length === 0) {
      return [];
    }

    return data.features.map((place: any) => {
      const [lng, lat] = place.center;
      return {
        lat,
        lng,
        name: place.text || place.place_name,
        address: place.place_name
      };
    });
  } catch (error) {
    console.error('Geocoding error:', error);
    return [];
  }
}

/**
 * Building cache to avoid repeated API calls
 */
const buildingCache = new Map<string, { lat: number; lng: number }>();

/**
 * Get coordinates for an NTU building
 */
export async function getBuildingLocation(
  buildingName: string,
  campus: 'City' | 'Clifton' | 'Brack' | 'London' | 'Mansfield' = 'City'
): Promise<{ lat: number; lng: number } | null> {
  const cacheKey = `${campus}:${buildingName}`;
  
  // Check cache first
  if (buildingCache.has(cacheKey)) {
    return buildingCache.get(cacheKey)!;
  }

  try {
    // Search query: "Building Name, Nottingham Trent University, Campus"
    const query = `${buildingName}, Nottingham Trent University, ${campus} Campus, Nottingham, UK`;
    
    const proximity = campus === 'City' 
      ? [-1.1545, 52.9585] as [number, number] // City Campus center
      : campus === 'Clifton'
      ? [-1.1850, 52.9385] as [number, number] // Clifton Campus center
      : [-1.1545, 52.9585] as [number, number]; // Default to City

    const results = await geocodeLocation(query, proximity, 'GB', 1);

    if (results && results.length > 0) {
      const location = { lat: results[0].lat, lng: results[0].lng };
      // Cache the result
      buildingCache.set(cacheKey, location);
      return location;
    }

    return null;
  } catch (error) {
    console.error(`Error geocoding building ${buildingName}:`, error);
    return null;
  }
}

/**
 * Get coordinates for multiple buildings in bulk
 */
export async function getBuildingLocationsBulk(
  buildings: Array<{ name: string; campus: string }>
): Promise<Map<string, { lat: number; lng: number }>> {
  const results = new Map();
  
  for (const building of buildings) {
    const location = await getBuildingLocation(
      building.name,
      building.campus as any
    );
    
    if (location) {
      results.set(building.name, location);
    }
  }
  
  return results;
}

/**
 * Fallback coordinates for common NTU buildings
 * Used when Mapbox API is unavailable
 */
export const FALLBACK_LOCATIONS: Record<string, { lat: number; lng: number }> = {
  'Arkwright': { lat: 52.9587, lng: -1.1538 },
  'Newton': { lat: 52.9575, lng: -1.1548 },
  'Chaucer': { lat: 52.9580, lng: -1.1542 },
  'Byron': { lat: 52.9590, lng: -1.1525 },
  'Boots Library': { lat: 52.9583, lng: -1.1543 },
  'Ada Byron King': { lat: 52.9395, lng: -1.1855 },
  'Mary Ann Evans': { lat: 52.9390, lng: -1.1845 },
};

