"use client";

import React, { useState, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import CenteredChatPrompt from "./chat/CenteredChatPrompt";
import ChatBottomSheet from "./chat/ChatBottomSheet";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface ChatInterfaceProps {
  onRouteGenerated: (route: { from: [number, number]; to: [number, number] }) => void;
  onLocationSelected: (location: { lat: number; lng: number; name: string }) => void;
  onInputFocus: () => void;
  onMessageSent?: () => void;
  routingProfile: "walking" | "cycling" | "driving";
  onRoutingProfileChange: (profile: "walking" | "cycling" | "driving") => void;
  routeDuration?: number;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  onRouteGenerated,
  onLocationSelected,
  onInputFocus,
  onMessageSent,
  routingProfile,
  onRoutingProfileChange,
  routeDuration,
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sheetHeight, setSheetHeight] = useState<"closed" | "half" | "full">("closed");
  const [userLocationName, setUserLocationName] = useState<string>("");
  const [destinationName, setDestinationName] = useState<string>("");

  const placeholders = [
    "Where do you want to go?",
    "What do you want to do?",
    "How can I help you today?",
  ];
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % placeholders.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Get user's location name via reverse geocoding
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const response = await fetch(
              `https://api.mapbox.com/geocoding/v5/mapbox.places/${position.coords.longitude},${position.coords.latitude}.json?access_token=${process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN}`
            );
            const data = await response.json();
            if (data.features && data.features.length > 0) {
              const place = data.features.find((f: any) => f.place_type.includes('place')) || data.features[0];
              setUserLocationName(place.place_name || "Nottingham Trent University");
            }
          } catch (error) {
            console.log("Reverse geocoding failed");
          }
        },
        (error) => console.log("Location access denied"),
        { timeout: 5000 }
      );
    }
  }, []);

  const parseLocationFromMessage = (content: string) => {
    const coordRegex = /\{lat:\s*(-?\d+\.?\d*),\s*lng:\s*(-?\d+\.?\d*)\}/g;
    const matches = [...content.matchAll(coordRegex)];

    if (matches.length > 0) {
      const firstMatch = matches[0];
      return {
        lat: parseFloat(firstMatch[1]),
        lng: parseFloat(firstMatch[2]),
      };
    }
    return null;
  };

  const parseRouteFromMessage = (content: string) => {
    // Extract ALL coordinates from message
    const coordRegex = /\{lat:\s*(-?\d+\.?\d*),\s*lng:\s*(-?\d+\.?\d*)\}/g;
    const matches = [...content.matchAll(coordRegex)];
    
    console.log('🔍 Found', matches.length, 'coordinate pairs in message');
    
    // If we have at least 2 coordinates, first is start, second is destination
    if (matches.length >= 2) {
      const start = {
        lat: parseFloat(matches[0][1]),
        lng: parseFloat(matches[0][2])
      };
      const end = {
        lat: parseFloat(matches[1][1]),
        lng: parseFloat(matches[1][2])
      };
      
      console.log('✅ Route parsed from message:', {
        from: [start.lng, start.lat],
        to: [end.lng, end.lat]
      });
      
      return {
        from: [start.lng, start.lat] as [number, number],
        to: [end.lng, end.lat] as [number, number],
      };
    }
    
    console.log('❌ Not enough coordinates for route (need 2, found', matches.length, ')');
    return null;
  };

  const extractLocationName = (content: string): string => {
    const nameRegex = /\*\*([^*]+Building[^*]*)\*\*/;
    const match = content.match(nameRegex);
    return match ? match[1] : "Location";
  };

  const callLuaAgent = async (
    query: string,
    userLocation?: { lat: number; lng: number }
  ): Promise<{ text: string; toolResults: any[] }> => {
    try {
      // Call our Next.js API route
      // This uses AI.generate() with agentId to access all tools
      const response = await fetch('/api/chat', {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query,
          userLocation,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `API error: ${response.statusText}`);
      }

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.error || "Failed to get response");
      }

      return {
        text: data.text || "Sorry, I didn't get a response from the agent.",
        toolResults: data.toolResults || []
      };
    } catch (error: any) {
      console.error("Lua Agent Error:", error);
      throw new Error(error.message || "Failed to connect to campus assistant");
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);
    
    // Open sheet to half on first message
    if (messages.length === 0) {
      setSheetHeight("half");
      if (onMessageSent) onMessageSent(); // Notify parent that chat has started
    }

    try {
      let userLocation: { lat: number; lng: number } | undefined;
      if (navigator.geolocation) {
        try {
          const position = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              timeout: 3000,
              enableHighAccuracy: false,
              maximumAge: 60000,
            });
          });
          userLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
        } catch (geoError) {
          console.log("Location not available");
        }
      }

      const { text, toolResults } = await callLuaAgent(input, userLocation);

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: text,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Handle tool results - extract coordinates from structured data
      let foundLocation = false;
      if (toolResults && toolResults.length > 0) {
        for (const result of toolResults) {
          // Handle route data from tools
          if (result && result.route) {
            // Use actual user location from frontend, not from tool result
            // This ensures we always use the real current location
            const route = {
              from: userLocation 
                ? [userLocation.lng, userLocation.lat] as [number, number]
                : [result.route.from.lng, result.route.from.lat] as [number, number],
              to: [result.route.to.lng, result.route.to.lat] as [number, number],
            };
            
            // Get destination name
            const locationName = result.locations?.[0]?.name || 'Destination';
            setDestinationName(locationName);
            
            onRouteGenerated(route);
            foundLocation = true;
          }
          
          // Handle single location data
          if (result && result.locations && result.locations.length > 0) {
            const firstLocation = result.locations[0];
            if (firstLocation.location) {
              onLocationSelected({
                lat: firstLocation.location.lat,
                lng: firstLocation.location.lng,
                name: firstLocation.name || 'Location',
              });
              foundLocation = true;
            }
          }
        }
      }

      // ALWAYS parse from message text for accurate Street View coordinates
      const parsedRoute = parseRouteFromMessage(text);
      if (parsedRoute) {
        // Use parsed route (overrides tool results for accuracy)
        onRouteGenerated(parsedRoute);
        
        // Extract destination coordinates for Street View
        const destLat = parsedRoute.to[1];
        const destLng = parsedRoute.to[0];
        
        const locationName = extractLocationName(text);
        onLocationSelected({ lat: destLat, lng: destLng, name: locationName });
        setDestinationName(locationName);
        foundLocation = true;
      } else if (!foundLocation) {
        // Only use tool results if no coordinates in message
        const location = parseLocationFromMessage(text);
        if (location) {
          const locationName = extractLocationName(text);
          onLocationSelected({ ...location, name: locationName });
        }
      }
    } catch (error: any) {
      console.error("Error sending message:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: error.message || "Sorry, I encountered an error. Please try again!",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSheetHeight = () => {
    setSheetHeight((prev) => {
      if (prev === "closed") return "half";
      if (prev === "half") return "full";
      return "closed"; // full -> closed
    });
  };

  return (
    <>
      <AnimatePresence mode="wait">
        {messages.length === 0 && (
          <CenteredChatPrompt
            key="centered"
            input={input}
            onInputChange={setInput}
            onSubmit={handleSend}
            onInputFocus={onInputFocus}
            isLoading={isLoading}
            placeholder={placeholders[placeholderIndex]}
          />
        )}
      </AnimatePresence>

      {messages.length > 0 && (
        <ChatBottomSheet
          messages={messages}
          input={input}
          onInputChange={setInput}
          onSubmit={handleSend}
          isLoading={isLoading}
          sheetHeight={sheetHeight}
          onToggleHeight={toggleSheetHeight}
          onMinimize={() => setSheetHeight("closed")}
          placeholder={placeholders[placeholderIndex]}
          userLocation={userLocationName}
          routingProfile={routingProfile}
          onRoutingProfileChange={onRoutingProfileChange}
          routeDuration={routeDuration}
          destination={destinationName}
        />
      )}
    </>
  );
};

export default ChatInterface;
