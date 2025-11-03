import { env } from 'lua-cli';

/**
 * Google Geocoding Service
 * More accurate for finding specific buildings and addresses
 */

const GOOGLE_API_KEY = env('GOOGLE_MAPS_API_KEY');

if (!GOOGLE_API_KEY) {
  console.warn('⚠️ GOOGLE_MAPS_API_KEY not set - location search will be limited');
}

/**
 * Geocode a location using Google Geocoding API
 * More accurate than Mapbox for specific buildings
 */
export async function geocodeLocationGoogle(
  query: string,
  bias?: { lat: number; lng: number } // Bias results near this location
): Promise<Array<{ lat: number; lng: number; name: string; address: string }>> {
  if (!GOOGLE_API_KEY) {
    console.warn('Google API key not available');
    return [];
  }

  try {
    const encodedQuery = encodeURIComponent(query);
    const biasParam = bias ? `&location=${bias.lat},${bias.lng}&radius=5000` : '';
    
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodedQuery}&key=${GOOGLE_API_KEY}${biasParam}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      console.error('Google API error:', response.statusText);
      return [];
    }

    const data = await response.json();
    
    if (data.status !== 'OK' || !data.results || data.results.length === 0) {
      console.warn('No results from Google Geocoding:', data.status);
      return [];
    }

    return data.results.slice(0, 5).map((result: any) => ({
      lat: result.geometry.location.lat,
      lng: result.geometry.location.lng,
      name: result.address_components[0]?.long_name || result.formatted_address,
      address: result.formatted_address
    }));
  } catch (error) {
    console.error('Google geocoding error:', error);
    return [];
  }
}

/**
 * Building cache to avoid repeated API calls
 */
const buildingCache = new Map<string, { lat: number; lng: number }>();

/**
 * Get coordinates for an NTU building using Google
 */
export async function getNTUBuildingLocation(
  buildingName: string,
  campus: 'City' | 'Clifton' | 'Brack' | 'London' | 'Mansfield' = 'City'
): Promise<{ lat: number; lng: number } | null> {
  const cacheKey = `${campus}:${buildingName}`;
  
  // Check cache first
  if (buildingCache.has(cacheKey)) {
    return buildingCache.get(cacheKey)!;
  }

  try {
    // Build precise query for Google
    const query = `${buildingName} Building, Nottingham Trent University, ${campus} Campus, Nottingham, UK`;
    
    const bias = campus === 'City' 
      ? { lat: 52.9585, lng: -1.1545 } // City Campus center
      : campus === 'Clifton'
      ? { lat: 52.9385, lng: -1.1850 } // Clifton Campus center
      : { lat: 52.9585, lng: -1.1545 }; // Default to City

    const results = await geocodeLocationGoogle(query, bias);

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
 * Fallback coordinates for common NTU buildings
 */
export const FALLBACK_LOCATIONS: Record<string, { lat: number; lng: number }> = {
  'Arkwright': { lat: 52.9587, lng: -1.1538 },
  'Newton': { lat: 52.9575, lng: -1.1548 },
  'Chaucer': { lat: 52.9580, lng: -1.1542 },
  'Byron': { lat: 52.9590, lng: -1.1525 },
  'Boots Library': { lat: 52.95804372779275, lng: -1.1545389695509496 },
  'Ada Byron King': { lat: 52.9395, lng: -1.1855 },
  'Mary Ann Evans': { lat: 52.91151412827844, lng: -1.184361509923457 },
  'Bonington': { lat: 52.9583, lng: -1.1536 },
};

