"use client";

import { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import { Trash2, Sparkles, Loader2 } from "lucide-react";
import { CodeBlock } from "./CodeBlock";
import ChatInput from "./ChatInput";

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
}

const STARTER_PROMPTS = [
  "Explain two pointers with an example",
  "Time complexity of Merge Sort",
  "Tips to debug a segfault in C",
];

interface ChatProps {
  compact?: boolean;
  onMessagesChange?: (count: number) => void;
  clearSignal?: number;
}

export default function Chat({
  compact = false,
  onMessagesChange,
  clearSignal,
}: ChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    onMessagesChange?.(messages.length);
  }, [messages.length, onMessagesChange]);

  useEffect(() => {
    if (clearSignal !== undefined && clearSignal > 0) {
      setMessages([]);
      setError(null);
    }
  }, [clearSignal]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleClear = () => {
    setMessages([]);
    setError(null);
  };

  const handleSendMessage = async (text: string) => {
    setError(null);
    setIsLoading(true);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text,
    };

    // Send previous turns only (the new message is sent separately as `message`)
    const historyPayload = messages.slice(-10).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history: historyPayload }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to get AI response.");
      }

      const aiMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        role: "model",
        text: data.reply || "No response received.",
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Something went wrong. Try again.";
      setError(msg);
      // Roll back the failed optimistic message
      setMessages((prev) => prev.filter((m) => m.id !== userMsg.id));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className={`flex flex-col h-full w-full ${
        compact ? "" : "max-w-4xl mx-auto"
      }`}
    >
      {/* Optional header bar for full-page view */}
      {!compact && messages.length > 0 && (
        <div className="flex items-center justify-between mb-3 px-1">
          <span className="text-xs text-gray-400">
            Temporary chat — cleared when you refresh or close this tab
          </span>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear chat
          </button>
        </div>
      )}

      {/* Messages area */}
      <div
        className={`flex-1 overflow-y-auto space-y-4 ${
          compact
            ? "p-3"
            : "p-5 bg-black/35 backdrop-blur-lg border border-white/15 rounded-2xl shadow-2xl min-h-[420px] max-h-[calc(100vh-260px)]"
        }`}
      >
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center px-3 py-6">
            <div className="w-10 h-10 rounded-full bg-primary/15 text-primary flex items-center justify-center mb-3">
              <Sparkles className="w-5 h-5" />
            </div>
            <p className="font-semibold text-white text-sm">
              Temporary AI Coding Helper
            </p>
            <p className="text-xs text-gray-400 mt-1 max-w-xs">
              Ask for DSA hints, code explanations, or debugging help. Nothing is stored in any database.
            </p>

            <div className="flex flex-wrap justify-center gap-2 mt-4">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSendMessage(prompt)}
                  disabled={isLoading}
                  className="text-xs px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/15 border border-white/15 text-gray-200 transition disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[90%] rounded-2xl px-4 py-2.5 text-sm border ${
                msg.role === "user"
                  ? "bg-primary/20 border-primary/40 text-white"
                  : "bg-white/5 border-white/15 text-gray-100"
              }`}
            >
              {msg.role === "user" ? (
                <p className="whitespace-pre-wrap break-words">{msg.text}</p>
              ) : (
                <div className="prose prose-invert prose-sm max-w-none break-words">
                  <ReactMarkdown
                    components={{
                      code(props) {
                        const { children, className, ...rest } = props;
                        const match = /language-(\w+)/.exec(className || "");
                        return match ? (
                          <CodeBlock
                            language={match[1]}
                            value={String(children).replace(/\n$/, "")}
                          />
                        ) : (
                          <code
                            {...rest}
                            className="bg-white/10 px-1 py-0.5 rounded text-xs"
                          >
                            {children}
                          </code>
                        );
                      },
                    }}
                  >
                    {msg.text}
                  </ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 bg-white/5 border border-white/15 text-xs text-gray-300">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
              Thinking...
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl px-3 py-2 bg-red-950/60 border border-red-800/60 text-xs text-red-200">
            {error}
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input */}
      <div className={compact ? "p-3 border-t border-white/10" : "mt-4"}>
        <ChatInput
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          compact={compact}
        />
      </div>
    </div>
  );
}
