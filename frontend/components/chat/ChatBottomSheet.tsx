"use client";

import React, { useRef, useEffect, useState } from "react";
import { Maximize2, Minimize2, MapPin, Clock, Thermometer, PersonStanding, Bike, Car } from "lucide-react";
import { motion } from "framer-motion";
import ChatMessage, { LoadingMessage } from "./ChatMessage";
import ChatInput from "./ChatInput";
import RoutingProfileSelector from "../RoutingProfileSelector";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface ChatBottomSheetProps {
  messages: Message[];
  input: string;
  onInputChange: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  sheetHeight: "closed" | "half" | "full";
  onToggleHeight: () => void;
  onMinimize?: () => void;
  placeholder: string;
  userLocation?: string;
  routingProfile?: "walking" | "cycling" | "driving";
  onRoutingProfileChange?: (profile: "walking" | "cycling" | "driving") => void;
  routeDuration?: number;
  destination?: string;
}

const ChatBottomSheet: React.FC<ChatBottomSheetProps> = ({
  messages,
  input,
  onInputChange,
  onSubmit,
  isLoading,
  sheetHeight,
  onToggleHeight,
  onMinimize,
  placeholder,
  userLocation,
  routingProfile = "walking",
  onRoutingProfileChange,
  routeDuration,
  destination,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startY, setStartY] = useState(0);
  const [currentTime, setCurrentTime] = useState("");
  const [temperature, setTemperature] = useState<number | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Update time every second
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        second: '2-digit',
        hour12: false 
      }));
    };
    
    updateTime();
    const interval = setInterval(updateTime, 1000); // Update every second
    return () => clearInterval(interval);
  }, []);

  // Fetch weather data
  useEffect(() => {
    const fetchWeather = async () => {
      // Default to Nottingham coordinates if geolocation fails
      const lat = 52.9585;
      const lng = -1.1545;
      
      try {
        const response = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true`,
          { mode: 'cors' }
        );
        const data = await response.json();
        if (data.current_weather && data.current_weather.temperature !== undefined) {
          setTemperature(Math.round(data.current_weather.temperature));
        }
      } catch (error) {
        console.error("Weather fetch failed:", error);
        // Set a default temperature if API fails
        setTemperature(12);
      }
    };

    fetchWeather();
  }, []);

  const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDragging(true);
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    setStartY(clientY);
  };

  const handleDragMove = (e: MouseEvent | TouchEvent) => {
    if (!isDragging) return;
    
    const clientY = 'touches' in e ? (e as TouchEvent).touches[0].clientY : (e as MouseEvent).clientY;
    const deltaY = startY - clientY;

    // Swipe up = expand, swipe down = minimize
    if (deltaY > 50 && sheetHeight === "half") {
      onToggleHeight(); // half -> full
      setIsDragging(false);
    } else if (deltaY < -50) {
      if (sheetHeight === "full") {
        onToggleHeight(); // full -> closed
      } else if (sheetHeight === "half") {
        if (onMinimize) onMinimize(); // half -> closed
      }
      setIsDragging(false);
    }
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleDragMove);
      window.addEventListener('mouseup', handleDragEnd);
      window.addEventListener('touchmove', handleDragMove);
      window.addEventListener('touchend', handleDragEnd);

      return () => {
        window.removeEventListener('mousemove', handleDragMove);
        window.removeEventListener('mouseup', handleDragEnd);
        window.removeEventListener('touchmove', handleDragMove);
        window.removeEventListener('touchend', handleDragEnd);
      };
    }
  }, [isDragging, startY, sheetHeight]);

  // Closed state - Shows current location or route info (Dynamic Island style)
  if (sheetHeight === "closed") {
    const getTransportIcon = () => {
      if (routingProfile === "walking") return <PersonStanding className="text-white/70" size={16} />;
      if (routingProfile === "cycling") return <Bike className="text-white/70" size={16} />;
      return <Car className="text-white/70" size={16} />;
    };

    const formatDuration = (seconds: number) => {
      const mins = Math.round(seconds / 60);
      return mins < 60 ? `${mins} min` : `${Math.floor(mins / 60)}h ${mins % 60}m`;
    };

    return (
      <motion.div
        initial={{ y: 100, opacity: 0, scale: 0.9 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 100, opacity: 0, scale: 0.9 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        onClick={onToggleHeight}
        className="fixed bottom-40 left-0 right-0 mx-auto w-fit bg-neutral-900/20 backdrop-blur-xl rounded-full px-6 py-5 cursor-pointer hover:bg-neutral-900 transition-all z-20 flex items-center gap-4"
      >
        {/* Show route info if route duration is available */}
        {routeDuration && destination ? (
          <>
            <div className="items-center gap-2 hidden lg:flex">
              <span className="text-white/80 text-sm font-medium">
                {userLocation || "Your location"} → {destination}
              </span>
            </div>
            
            <div className="h-4 w-px bg-white/20 hidden lg:block"></div>
            
            <div className="flex items-center gap-2">
              {getTransportIcon()}
              <span className="text-white/80 text-sm font-medium">
                {formatDuration(routeDuration)}
              </span>
            </div>
            
            <div className="h-4 w-px bg-white/20"></div>
            
            {currentTime && (
              <div className="flex items-center gap-1">
                <Clock className="text-white/70" size={16} />
                <span className="text-white/80 text-sm font-medium">{currentTime}</span>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="items-center gap-2 hidden lg:flex">
              <MapPin className="text-white/70" size={16} />
              <span className="text-white/80 text-sm font-medium">
                {userLocation || "NTU"}
              </span>
            </div>
            
            <div className="h-4 w-px bg-white/20"></div>
            
            <div className="flex items-center gap-3">
              {temperature !== null && (
                <div className="flex items-center gap-1">
                  <Thermometer className="text-white/70" size={16} />
                  <span className="text-white/80 text-sm font-medium">{temperature}°C</span>
                </div>
              )}
              
              {currentTime && (
                <div className="flex items-center gap-1">
                  <Clock className="text-white/70" size={16} />
                  <span className="text-white/80 text-sm font-medium">{currentTime}</span>
                </div>
              )}
            </div>
          </>
        )}
      </motion.div>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 flex justify-center z-40">
      <motion.div
        ref={sheetRef}
        initial={{ y: "100%", opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: "100%", opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className={`w-full max-w-[900px] bg-neutral-900/55 backdrop-blur-xl rounded-t-[45px] transition-all duration-300 flex flex-col ${
          sheetHeight === "half" ? "h-[50vh]" : "h-[85vh]"
        }`}
      >
      {/* Drag Handle */}
      <div
        className="flex justify-center pt-3 pb-2 cursor-grab active:cursor-grabbing"
        onMouseDown={handleDragStart}
        onTouchStart={handleDragStart}
      >
        <div className="w-16 h-1 bg-neutral-700 rounded-full hover:bg-neutral-600 transition"></div>
      </div>

      {/* Header with Routing Profile Selector */}
      <div className="px-6 py-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-neutral-100/70 text-base">NTU Navigator</h3>
          </div>
          <button
            onClick={onToggleHeight}
            className="text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg p-2 transition"
          >
            {sheetHeight === "full" ? (
              <Minimize2 size={18} />
            ) : (
              <Maximize2 size={18} />
            )}
          </button>
        </div>
        
        {/* Routing Profile Selector */}
        {onRoutingProfileChange && (
          <div className="flex justify-center">
            <RoutingProfileSelector
              selectedProfile={routingProfile}
              onSelectProfile={onRoutingProfileChange}
            />
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-2 space-y-3 custom-scrollbar">
        {messages.map((message) => (
          <ChatMessage key={message.id} {...message} />
        ))}
        {isLoading && <LoadingMessage />}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="px-3 py-4 bg-neutral-800 rounded-t-[45px]">
        <ChatInput
          value={input}
          onChange={onInputChange}
          onSubmit={onSubmit}
          isLoading={isLoading}
          placeholder={placeholder}
        />
      </div>
      </motion.div>
    </div>
  );
};

export default ChatBottomSheet;

