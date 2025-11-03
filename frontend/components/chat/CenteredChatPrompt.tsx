"use client";

import React from "react";
import { motion } from "framer-motion";
import ChatInput from "./ChatInput";

interface CenteredChatPromptProps {
  input: string;
  onInputChange: (value: string) => void;
  onSubmit: () => void;
  onInputFocus: () => void;
  isLoading: boolean;
  placeholder: string;
}

const CenteredChatPrompt: React.FC<CenteredChatPromptProps> = ({
  input,
  onInputChange,
  onSubmit,
  onInputFocus,
  isLoading,
  placeholder,
}) => {
  const suggestions = [
    "Find study rooms",
    "Next shuttle",
    "Gym status",
    "Events today",
  ];

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 flex flex-col items-center justify-center pointer-events-none z-10"
    >
      <motion.div
        initial={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col items-center mb-8"
      >
        <h1 className="text-5xl font-bold text-neutral-100/80 mb-2 drop-shadow-lg">
          [redacted]
        </h1>
        <p className="text-neutral-100/70 text-xl">Your Smart Campus Assistant</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.3 }}
        className="pointer-events-auto w-full max-w-3xl px-4"
      >
        <ChatInput
          value={input}
          onChange={onInputChange}
          onSubmit={onSubmit}
          onFocus={onInputFocus}
          isLoading={isLoading}
          placeholder={placeholder}
          centered
        />

        {/* Quick Suggestions */}
        <div className="mt-4 flex flex-wrap gap-2 justify-center">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => {
                onInputChange(suggestion);
                setTimeout(() => onSubmit(), 100);
              }}
              className="bg-neutral-900/40 backdrop-blur-md hover:bg-neutral-900 text-white px-4 py-2 rounded-full text-sm transition-all"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default CenteredChatPrompt;

