"use client";

import { useState, FormEvent } from "react";
import { Send } from "lucide-react";

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  compact?: boolean;
}

export default function ChatInput({
  onSendMessage,
  isLoading,
  compact = false,
}: ChatInputProps) {
  const [input, setInput] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input.trim());
    setInput("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex items-center gap-2 bg-white/10 backdrop-blur-lg border border-white/20 rounded-full shadow-lg ${
        compact ? "p-1.5 pl-4" : "p-2 pl-5"
      }`}
    >
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={isLoading ? "Thinking..." : "Ask a coding question..."}
        disabled={isLoading}
        maxLength={2000}
        className={`flex-1 bg-transparent text-white placeholder-gray-400 focus:outline-none disabled:opacity-50 ${
          compact ? "text-sm py-1.5" : "text-base py-2"
        }`}
      />
      <button
        type="submit"
        disabled={isLoading || !input.trim()}
        aria-label="Send message"
        className={`rounded-full bg-primary hover:bg-primary-hover text-white transition disabled:opacity-40 disabled:cursor-not-allowed shrink-0 ${
          compact ? "p-2" : "p-2.5"
        }`}
      >
        <Send className={compact ? "w-4 h-4" : "w-4 h-4"} />
      </button>
    </form>
  );
}
