"use client";

import React from "react";
import { PersonStanding, Bike, Car } from "lucide-react";

export type RoutingProfile = "walking" | "cycling" | "driving";

interface RoutingProfileSelectorProps {
  selectedProfile: RoutingProfile;
  onSelectProfile: (profile: RoutingProfile) => void;
}

const RoutingProfileSelector: React.FC<RoutingProfileSelectorProps> = ({
  selectedProfile,
  onSelectProfile,
}) => {
  const profiles: { id: RoutingProfile; icon: React.ReactNode; label: string }[] = [
    { id: "walking", icon: <PersonStanding size={18} />, label: "Walk" },
    { id: "cycling", icon: <Bike size={18} />, label: "Bike" },
    { id: "driving", icon: <Car size={18} />, label: "Drive" },
  ];

  return (
    <div className="flex items-center gap-2 bg-neutral-800/90 backdrop-blur-xl rounded-full p-1.5">
      {profiles.map((profile) => (
        <button
          key={profile.id}
          onClick={() => onSelectProfile(profile.id)}
          className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${
            selectedProfile === profile.id
              ? "bg-white text-black"
              : "text-white/70 hover:text-white hover:bg-neutral-700"
          }`}
        >
          {profile.icon}
          <span className="text-sm font-medium">{profile.label}</span>
        </button>
      ))}
    </div>
  );
};

export default RoutingProfileSelector;

