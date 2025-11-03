"use client";

import React, { useState, useEffect, useRef } from "react";
import { MapPin, Loader2, ArrowUp, Building2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { searchBuildings, type NTUBuilding } from "../../data/ntu-buildings";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onFocus?: () => void;
  isLoading: boolean;
  placeholder: string;
  centered?: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({
  value,
  onChange,
  onSubmit,
  onFocus,
  isLoading,
  placeholder,
  centered = false,
}) => {
  const [suggestions, setSuggestions] = useState<NTUBuilding[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Debounced search - wait 1s after user stops typing
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (value.trim().length > 0) {
        // Get the last word being typed
        const words = value.trim().split(/\s+/);
        const lastWord = words[words.length - 1];
        
        if (lastWord.length >= 1) {
          const results = searchBuildings(lastWord, 5);
          setSuggestions(results);
          setShowSuggestions(results.length > 0);
        }
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 800); // Wait 0.8 seconds after last keystroke

    return () => clearTimeout(timeoutId);
  }, [value]);

  // Close suggestions when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleBuildingSelect = (building: NTUBuilding) => {
    // Replace the last word with the building name
    const words = value.trim().split(/\s+/);
    words[words.length - 1] = building.name;
    onChange(words.join(' '));
    setShowSuggestions(false);
    setSuggestions([]);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (showSuggestions && suggestions.length > 0) {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex(prev => prev < suggestions.length - 1 ? prev + 1 : prev);
          return;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
          return;
        case 'Tab':
          e.preventDefault();
          if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
            handleBuildingSelect(suggestions[selectedIndex]);
          } else if (suggestions.length > 0) {
            handleBuildingSelect(suggestions[0]);
          }
          return;
        case 'Escape':
          setShowSuggestions(false);
          return;
      }
    }

    if (e.key === "Enter" && !isLoading) {
      setShowSuggestions(false);
      onSubmit();
    }
  };

  if (centered) {
    return (
      <div ref={wrapperRef} className="relative w-full">
        <div className="bg-neutral-900/40 backdrop-blur-xl rounded-[45px]">
          <div className="flex items-center gap-4 px-6 py-2">
            <MapPin className="text-neutral-400" size={20} />
            <div className="flex-1 relative py-3">
              <AnimatePresence mode="wait">
                <motion.div
                  key={placeholder}
                  initial={{ rotateX: 90, opacity: 0 }}
                  animate={{ rotateX: 0, opacity: 1 }}
                  exit={{ rotateX: -90, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="absolute inset-0 flex items-center"
                >
                  {!value && (
                    <span className="text-lg text-neutral-500">{placeholder}</span>
                  )}
                </motion.div>
              </AnimatePresence>
              <input
                type="text"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={handleKeyPress}
                onFocus={onFocus}
                className="w-full bg-transparent focus:outline-none text-lg text-white relative z-10"
                disabled={isLoading}
                autoFocus
              />
            </div>
            <button
              onClick={onSubmit}
              disabled={isLoading || !value.trim()}
              className="bg-white text-black p-3.5 rounded-full hover:bg-neutral-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {isLoading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <ArrowUp size={20} />
              )}
            </button>
          </div>
        </div>

        {/* Building Autocomplete Suggestions */}
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute z-50 w-full mt-3 bg-neutral-900/45 backdrop-blur-xl ring-1 ring-neutral-400/20 rounded-2xl shadow-2xl max-h-80 overflow-y-auto">
            {suggestions.map((building, index) => (
              <button
                key={building.id}
                onClick={() => handleBuildingSelect(building)}
                className={`w-full px-5 py-4 text-left transition-colors flex items-center gap-3
                  ${index === selectedIndex ? 'bg-white/20' : 'hover:bg-white/10'}
                  ${index !== suggestions.length - 1 ? 'border-b border-white/10' : ''}
                  ${index === 0 ? 'rounded-t-2xl' : ''}
                  ${index === suggestions.length - 1 ? 'rounded-b-2xl' : ''}`}
              >
                <Building2 size={18} className="text-white/60 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-white truncate">{building.name}</div>
                  <div className="text-sm text-white/60">{building.campus} Campus</div>
                </div>
                <div className="text-xs font-mono text-white/40 bg-white/10 px-2 py-1 rounded flex-shrink-0">
                  {building.id}
                </div>
                {index === 0 && (
                  <div className="text-xs text-white/40 flex-shrink-0">Press Tab</div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Bottom sheet input
  return (
    <div ref={wrapperRef} className="relative w-full z-45">
      <div className="flex items-center gap-3 bg-neutral-800 rounded-full px-5 py-1">
        <MapPin className="text-neutral-500" size={18} />
        <div className="flex-1 relative py-3.5">
          <AnimatePresence mode="wait">
            <motion.div
              key={placeholder}
              initial={{ rotateX: 90, opacity: 0 }}
              animate={{ rotateX: 0, opacity: 1 }}
              exit={{ rotateX: -90, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 flex items-center pointer-events-none"
            >
              {!value && <span className="text-neutral-500">{placeholder}</span>}
            </motion.div>
          </AnimatePresence>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyPress}
            className="w-full bg-transparent focus:outline-none text-white relative z-10"
            disabled={isLoading}
            autoFocus
          />
        </div>
        <button
          onClick={onSubmit}
          disabled={isLoading || !value.trim()}
          className="bg-white text-black p-3 rounded-full hover:bg-neutral-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all shrink-0"
        >
          {isLoading ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <ArrowUp size={18} />
          )}
        </button>
      </div>

      {/* Building Autocomplete Suggestions */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-50 w-full mt-2 bg-neutral-900/95 backdrop-blur-xl border border-white/20 rounded-xl shadow-2xl max-h-60 overflow-y-auto">
          {suggestions.map((building, index) => (
            <button
              key={building.id}
              onClick={() => handleBuildingSelect(building)}
              className={`w-full px-4 py-3 text-left transition-colors flex items-center gap-3
                ${index === selectedIndex ? 'bg-white/20' : 'hover:bg-white/10'}
                ${index !== suggestions.length - 1 ? 'border-b border-white/10' : ''}
                ${index === 0 ? 'rounded-t-xl' : ''}
                ${index === suggestions.length - 1 ? 'rounded-b-xl' : ''}`}
            >
              <Building2 size={16} className="text-white/60 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-white truncate">{building.name}</div>
                <div className="text-xs text-white/60">{building.campus} Campus</div>
              </div>
              <div className="text-xs font-mono text-white/40 bg-white/10 px-2 py-1 rounded flex-shrink-0">
                {building.id}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChatInput;

