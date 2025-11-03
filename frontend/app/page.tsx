"use client";

import React from "react";
import CampusMap from "@/components/CampusMap";
import ChatInterface from "@/components/ChatInterface";
import GameNav from "@/components/game/GameNav";
import GameStats from "@/components/game/GameStats";

export default function Home() {
  const [route, setRoute] = React.useState<{
    from: [number, number];
    to: [number, number];
  } | null>(null);

  const [selectedLocation, setSelectedLocation] = React.useState<{
    lat: number;
    lng: number;
    name: string;
  } | null>(null);

  const [shouldZoomIn, setShouldZoomIn] = React.useState(false);
  const [hasMessages, setHasMessages] = React.useState(false);
  const [routingProfile, setRoutingProfile] = React.useState<"walking" | "cycling" | "driving">("walking");
  const [routeDuration, setRouteDuration] = React.useState<number | undefined>(undefined);
  const [showStreetView, setShowStreetView] = React.useState(false);

  // Show Street View when a location is selected
  React.useEffect(() => {
    setShowStreetView(selectedLocation !== null);
  }, [selectedLocation]);

  return (
    <main className="relative w-full h-screen overflow-hidden">
      {/* Campus Map - Full screen */}
      <CampusMap 
        route={route} 
        selectedLocation={selectedLocation}
        shouldZoomIn={shouldZoomIn}
        hasMessages={hasMessages}
        routingProfile={routingProfile}
        onRouteDurationChange={setRouteDuration}
        showStreetView={showStreetView}
        onToggleStreetView={() => setShowStreetView(!showStreetView)}
      />

      {/* Chat Interface - Overlay */}
      <ChatInterface 
        onRouteGenerated={(r) => {
          setRoute(r);
          setShowStreetView(true);
        }}
        onLocationSelected={setSelectedLocation}
        onInputFocus={() => setShouldZoomIn(true)}
        onMessageSent={() => setHasMessages(true)}
        routingProfile={routingProfile}
        onRoutingProfileChange={setRoutingProfile}
        routeDuration={routeDuration}
      />

      {/* Game Navigation */}
      <GameNav />
    </main>
  );
}

