"use client";

import React, { useRef, useEffect, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import MapControls from "./MapControls";
import { TREASURES } from "@/data/treasures";
import { useGameStore } from "@/context/GameContext";
import { createRoot } from "react-dom/client";
import TreasureMarker from "./game/TreasureMarker";

// Mapbox access token
mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || "";

interface CampusMapProps {
  route: {
    from: [number, number];
    to: [number, number];
  } | null;
  selectedLocation: {
    lat: number;
    lng: number;
    name: string;
  } | null;
  shouldZoomIn?: boolean;
  hasMessages?: boolean;
  routingProfile?: "walking" | "cycling" | "driving";
  onRouteDurationChange?: (duration: number) => void;
  showStreetView?: boolean;
  onToggleStreetView?: () => void;
}

const CampusMap: React.FC<CampusMapProps> = ({ route, selectedLocation, shouldZoomIn, hasMessages, routingProfile = "walking", onRouteDurationChange, showStreetView = false, onToggleStreetView }) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [hasZoomedIn, setHasZoomedIn] = useState(false);
  const [is3D, setIs3D] = useState(true);
  const [turnDirections, setTurnDirections] = useState<any[]>([]);
  const [showDirections, setShowDirections] = useState(false);
  const routeSourceId = "route";
  const userMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const destinationMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const rotationAnimationRef = useRef<number | null>(null);
  const treasureMarkersRef = useRef<mapboxgl.Marker[]>([]);
  
  // Game state
  const treasuresCollected = useGameStore((state) => state.treasuresCollected);

  // Calculate sun position based on time of day
  const getSunPosition = (): [number, number] => {
    const hour = new Date().getHours();
    const minute = new Date().getMinutes();
    const timeDecimal = hour + minute / 60;
    
    // Sun azimuth (horizontal position): 0-360 degrees
    // Sun altitude (vertical position): 0-90 degrees
    
    if (timeDecimal < 6) {
      // Night: sun below horizon
      return [90, -30];
    } else if (timeDecimal < 12) {
      // Morning: sun rising in east
      const progress = (timeDecimal - 6) / 6; // 0 to 1
      return [90, progress * 60]; // Azimuth 90° (east), altitude 0-60°
    } else if (timeDecimal < 18) {
      // Afternoon: sun setting in west
      const progress = (timeDecimal - 12) / 6; // 0 to 1
      return [270, 60 - progress * 60]; // Azimuth 270° (west), altitude 60-0°
    } else {
      // Evening/night: sun below horizon
      return [270, -30];
    }
  };

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      // Use Mapbox Standard style (default in v3) - has built-in beautiful 3D buildings
      style: "mapbox://styles/mapbox/standard",
      // Start zoomed out showing all of Nottingham
      center: [-1.1545, 52.9585], // Nottingham center
      zoom: 12, // Zoomed out to show city
      pitch: 45, // Keep some tilt (never flat)
      bearing: 0,
      antialias: true,
    });

    // Add navigation controls
    map.current.addControl(new mapboxgl.NavigationControl(), "top-right");

    // Add geolocate control to track user location
    const geolocateControl = new mapboxgl.GeolocateControl({
      positionOptions: {
        enableHighAccuracy: true
      },
      trackUserLocation: true,
      showUserHeading: true,
      fitBoundsOptions: {
        maxZoom: 17.5, // Keep close zoom
        pitch: 75, // Maintain dramatic tilt
        bearing: -17.6, // Keep angled perspective
      }
    });

    map.current.addControl(geolocateControl, "top-right");

    // Listen for user location
    geolocateControl.on('geolocate', (e: any) => {
      setUserLocation([e.coords.longitude, e.coords.latitude]);
    });

    // Configure Standard style on load
    map.current.on('style.load', () => {
      // Set lighting preset (day, dusk, dawn, or night)
      const hour = new Date().getHours();
      let lightPreset = 'dusk';
      // if (hour < 6 || hour >= 20) {
      //   lightPreset = 'night';
      // } else if (hour >= 18 && hour < 20) {
      //   lightPreset = 'dusk';
      // } else if (hour >= 6 && hour < 8) {
      //   lightPreset = 'dawn';
      // }
      
      map.current!.setConfigProperty('basemap', 'lightPreset', lightPreset);
      
      // Start slow rotation animation
      startRotationAnimation();
      
      // Trigger geolocation silently in background
      setTimeout(() => {
        geolocateControl.trigger();
      }, 1000);
    });

    return () => {
      stopRotationAnimation();
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // Slow rotation animation (cinematic establishing shot)
  const startRotationAnimation = () => {
    if (!map.current) return;

    let currentBearing = 0;
    const rotateCamera = () => {
      if (!map.current || hasZoomedIn || hasMessages) return; // Stop if zoomed in or has messages
      
      currentBearing = (currentBearing + 0.05) % 360; // Slow rotation
      map.current.setBearing(currentBearing);
      rotationAnimationRef.current = requestAnimationFrame(rotateCamera);
    };

    rotationAnimationRef.current = requestAnimationFrame(rotateCamera);
  };

  const stopRotationAnimation = () => {
    if (rotationAnimationRef.current) {
      cancelAnimationFrame(rotationAnimationRef.current);
      rotationAnimationRef.current = null;
    }
  };

  // Add treasure markers to map
  useEffect(() => {
    if (!map.current || !map.current.isStyleLoaded()) return;

    // Clean up existing markers
    treasureMarkersRef.current.forEach(marker => marker.remove());
    treasureMarkersRef.current = [];

    // Add treasure markers
    TREASURES.forEach((treasure) => {
      const isCollected = treasuresCollected.includes(treasure.id);
      
      // Create marker element
      const markerDiv = document.createElement('div');
      markerDiv.style.cursor = 'pointer';
      
      // Render React component into marker
      const root = createRoot(markerDiv);
      root.render(
        <TreasureMarker
          treasure={treasure}
          isCollected={isCollected}
          onClick={() => {
            // Navigate to hunt page
            window.location.href = `/hunt?id=${treasure.id}`;
          }}
        />
      );

      // Create popup
      const popup = new mapboxgl.Popup({
        offset: 25,
        closeButton: false,
        className: 'treasure-popup',
      }).setHTML(`
        <div class="p-2">
          <div class="font-bold text-sm mb-1">${treasure.name}</div>
          <div class="text-xs text-white/70 mb-1">${treasure.rarity} • ${treasure.points} points</div>
          ${isCollected 
            ? '<div class="text-xs text-green-400">✓ Collected</div>' 
            : '<div class="text-xs text-pink-400">Tap to hunt!</div>'
          }
        </div>
      `);

      // Create marker
      const marker = new mapboxgl.Marker({
        element: markerDiv,
        anchor: 'center',
      })
        .setLngLat([treasure.position.lng, treasure.position.lat])
        .setPopup(popup)
        .addTo(map.current!);

      treasureMarkersRef.current.push(marker);
    });

    return () => {
      treasureMarkersRef.current.forEach(marker => marker.remove());
      treasureMarkersRef.current = [];
    };
  }, [treasuresCollected]); // Re-render when treasures collected changes

  // Cinematic zoom in when user focuses input OR when messages start
  useEffect(() => {
    if (!map.current || hasZoomedIn || !userLocation) return;
    if (!shouldZoomIn && !hasMessages) return;

    setHasZoomedIn(true);
    stopRotationAnimation(); // Stop rotation
    
    map.current.flyTo({
      center: userLocation,
      zoom: 17.5,
      pitch: 75,
      bearing: -17.6,
      duration: 2500,
      essential: true,
    });
  }, [shouldZoomIn, hasMessages, userLocation, hasZoomedIn]);

  // Draw route when route prop changes
  useEffect(() => {
    if (!map.current || !route) {
      console.log('Route effect triggered but no map or route', { hasMap: !!map.current, route });
      return;
    }

    const drawRoute = async () => {
      try {
        console.log('🗺️ DRAWING ROUTE FROM:', route.from, 'TO:', route.to, 'Profile:', routingProfile);
        
        // Switch to 2D view to see route clearly
        if (is3D) {
          map.current!.easeTo({
            pitch: 0,
            duration: 1000
          });
        }
        
        // Fetch route from Mapbox Directions API with selected profile
        const url = `https://api.mapbox.com/directions/v5/mapbox/${routingProfile}/${route.from[0]},${route.from[1]};${route.to[0]},${route.to[1]}?geometries=geojson&steps=true&access_token=${mapboxgl.accessToken}`;
        console.log('Fetching route from:', url);
        
        const response = await fetch(url);
        const json = await response.json();
        
        console.log('Directions API response:', json);
        
        if (!json.routes || json.routes.length === 0) {
          console.error('❌ No route found in response');
          return;
        }
        
        const routeData = json.routes[0];
        const routeGeoJSON = routeData.geometry;
        
        console.log('✅ Route geometry:', routeGeoJSON);
        console.log('Route distance:', routeData.distance, 'meters');
        console.log('Route duration:', routeData.duration, 'seconds');
        
        // Extract turn-by-turn directions
        const steps = routeData.legs[0]?.steps || [];
        const directions = steps.map((step: any) => ({
          instruction: step.maneuver?.instruction || step.name,
          distance: step.distance,
          duration: step.duration
        }));
        setTurnDirections(directions);
        setShowDirections(true);
        console.log('✅ Turn directions extracted:', directions.length, 'steps');
        
        // Pass duration to parent for dynamic island
        if (onRouteDurationChange) {
          onRouteDurationChange(routeData.duration);
        }

        // Remove existing route layers if any
        try {
          if (map.current!.getLayer(`${routeSourceId}-layer`)) {
            map.current!.removeLayer(`${routeSourceId}-layer`);
          }
          if (map.current!.getLayer(`${routeSourceId}-outline`)) {
            map.current!.removeLayer(`${routeSourceId}-outline`);
          }
          if (map.current!.getSource(routeSourceId)) {
            map.current!.removeSource(routeSourceId);
          }
        } catch (e) {
          // Ignore
        }

        // Add route source
        map.current!.addSource(routeSourceId, {
          type: "geojson",
          data: {
            type: "Feature",
            properties: {},
            geometry: routeGeoJSON,
          },
        });
        console.log('✅ Route source added');

        // Add route outline layer (white glow for contrast)
        map.current!.addLayer({
          id: `${routeSourceId}-outline`,
          type: "line",
          source: routeSourceId,
          layout: {
            "line-join": "round",
            "line-cap": "round",
          },
          paint: {
            "line-color": "#ffffff",
            "line-width": 12,
            "line-opacity": 0.6,
          },
        });

        // Add route main layer (bright pink/blue)
        map.current!.addLayer({
          id: `${routeSourceId}-layer`,
          type: "line",
          source: routeSourceId,
          layout: {
            "line-join": "round",
            "line-cap": "round",
          },
          paint: {
            "line-color": "#22d3ee", // Bright pink
            "line-width": 8,
            "line-opacity": 1,
          },
        });
        console.log('✅ Route line layers added (outline + main)');

        // Clean up old markers
        if (userMarkerRef.current) {
          userMarkerRef.current.remove();
          userMarkerRef.current = null;
        }
        if (destinationMarkerRef.current) {
          destinationMarkerRef.current.remove();
          destinationMarkerRef.current = null;
        }

        console.log('Adding markers - Start:', route.from, 'End:', route.to);

        // Add START marker (green) - using default Mapbox marker with custom color
        userMarkerRef.current = new mapboxgl.Marker({ color: "#4ade80" })
          .setLngLat(route.from)
          .addTo(map.current!);
        console.log('✅ GREEN Start marker added');

        // Add END marker (red) - using default Mapbox marker with custom color
        destinationMarkerRef.current = new mapboxgl.Marker({ color: "#f87171" })
          .setLngLat(route.to)
          .addTo(map.current!);
        console.log('✅ RED Destination marker added');

        // Fit map to show entire route
        const bounds = new mapboxgl.LngLatBounds();
        bounds.extend(route.from);
        bounds.extend(route.to);
        map.current!.fitBounds(bounds, { 
          padding: 120,
          pitch: 75,
          bearing: -17.6,
          duration: 2000
        });
        console.log('✅ Map fitted to route bounds');

      } catch (error) {
        console.error('❌ Error drawing route:', error);
      }
    };

    // Ensure map style is loaded before drawing
    if (map.current.isStyleLoaded()) {
      console.log('Map style already loaded, drawing route immediately');
      drawRoute();
    } else {
      console.log('Waiting for map style to load...');
      map.current.once('style.load', () => {
        console.log('Map style loaded, now drawing route');
        drawRoute();
      });
    }
  }, [route, routingProfile]); // Re-draw when route OR routing profile changes

  // Show selected location marker
  useEffect(() => {
    if (!map.current || !selectedLocation) return;

    // Clear previous destination marker
    if (destinationMarkerRef.current && !route) {
      destinationMarkerRef.current.remove();
    }

    const markerEl = document.createElement("div");
    markerEl.className = "w-7 h-7 bg-blue-400 rounded-full border-3 border-neutral-900 shadow-xl";

    const marker = new mapboxgl.Marker(markerEl)
      .setLngLat([selectedLocation.lng, selectedLocation.lat])
      .setPopup(
        new mapboxgl.Popup({ 
          offset: 25,
          closeButton: false,
          className: 'dark-popup',
        }).setHTML(
          `<div class="font-semibold text-black text-sm">${selectedLocation.name}</div>`
        )
      )
      .addTo(map.current!);

    // Fly to location with dramatic close-up
    map.current!.flyTo({
      center: [selectedLocation.lng, selectedLocation.lat],
      zoom: 18,
      pitch: 75,
      bearing: -17.6,
      essential: true,
      duration: 2000 // Smooth 2-second animation
    });

    marker.togglePopup();

    return () => {
      marker.remove();
    };
  }, [selectedLocation, route]);

  const toggle3D = () => {
    if (!map.current) return;
    
    const newIs3D = !is3D;
    setIs3D(newIs3D);
    
    // If there's a route, center on it when toggling
    if (route) {
      const bounds = new mapboxgl.LngLatBounds();
      bounds.extend(route.from);
      bounds.extend(route.to);
      
      map.current.fitBounds(bounds, {
        padding: 120,
        pitch: newIs3D ? 75 : 0,
        bearing: newIs3D ? -17.6 : 0,
        duration: 1000
      });
    } else {
      // Just toggle view without changing center
      map.current.easeTo({
        pitch: newIs3D ? 75 : 0,
        bearing: newIs3D ? -17.6 : 0,
        duration: 1000
      });
    }
  };

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="w-full h-full" />
      
      {/* Map Controls Stack (Legend, 3D Toggle, Turn Directions) */}
      <div className="absolute top-4 left-4 right-4 z-10 space-y-3 w-fit">
        <MapControls
          is3D={is3D}
          onToggle3D={toggle3D}
          turnDirections={turnDirections}
          showDirections={showDirections}
          onToggleDirections={() => setShowDirections(!showDirections)}
          selectedLocation={selectedLocation}
        />
      </div>
    </div>
  );
};

// Export function to trigger zoom in from parent
export const zoomToUserLocation = (mapInstance: mapboxgl.Map, location: [number, number]) => {
  mapInstance.flyTo({
    center: location,
    zoom: 17.5,
    pitch: 75,
    bearing: -17.6,
    duration: 2500,
    essential: true,
  });
};

export default CampusMap;

