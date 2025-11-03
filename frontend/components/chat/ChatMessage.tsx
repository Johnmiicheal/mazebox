"use client";

import React, { useRef, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

interface ChatMessageProps {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const ChatMessage: React.FC<ChatMessageProps> = ({
  role,
  content,
  timestamp,
}) => {
  const textRef = useRef<HTMLDivElement>(null);
  const [isShort, setIsShort] = useState(false);

  useEffect(() => {
    if (textRef.current) {
      const width = textRef.current.offsetWidth;
      setIsShort(width < 100);
    }
  }, [content]);

  return (
    <div
      className={`flex ${
        role === "user" ? "justify-end" : "justify-start"
      }`}
    >
      <div
        className={`max-w-[80%] p-4 ${
          role === "user"
            ? "bg-white/70  text-black"
            : "bg-neutral-900 text-white"
        } ${
          isShort 
            ? "rounded-full" 
            : role === "user" 
              ? "rounded-[45px] rounded-br-md" 
              : "rounded-[35px] rounded-bl-md"
        }`}
      >
        <div ref={textRef} className="text-sm whitespace-pre-wrap leading-relaxed">
          {content}
        </div>
      </div>
    </div>
  );
};

export const LoadingMessage: React.FC = () => (
  <div className="flex justify-start">
    <div className="bg-neutral-900 rounded-full p-3">
      <div className="flex items-center gap-1">
        <div className="w-2 h-2 bg-white/70 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
        <div className="w-2 h-2 bg-white/70 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
        <div className="w-2 h-2 bg-white/70 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
      </div>
    </div>
  </div>
);

export default ChatMessage;

