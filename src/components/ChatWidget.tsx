"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X, Trash2 } from "lucide-react";
import LottieAnimation from "./LottieAnimation";
import Chat from "./Chat";

export default function ChatWidget() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [msgCount, setMsgCount] = useState(0);
  const [clearSignal, setClearSignal] = useState(0);

  // Hide the floating widget on the dedicated full-page /chat route
  if (pathname === "/chat") {
    return null;
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {isOpen && (
          <motion.aside
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            aria-label="AI Coding Helper"
            className="w-[calc(100vw-2.5rem)] sm:w-[400px] h-[520px] max-h-[calc(100vh-120px)] flex flex-col rounded-2xl bg-[#141414]/95 backdrop-blur-xl border border-white/20 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/5 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 shrink-0">
                  <LottieAnimation />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-white leading-tight">
                    AI Coding Helper
                  </h2>
                  <p className="text-[11px] text-gray-400">
                    Temporary chat • Not saved
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {msgCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setClearSignal((n) => n + 1)}
                    title="Clear conversation"
                    aria-label="Clear conversation"
                    className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Close chat"
                  aria-label="Close chat"
                  className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 min-h-0">
              <Chat
                compact
                onMessagesChange={setMsgCount}
                clearSignal={clearSignal}
              />
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Compact Floating Robot Toggle Button (no background circle) */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        title={isOpen ? "Close AI Helper" : "Open AI Helper"}
        aria-label={isOpen ? "Close AI Helper" : "Open AI Helper"}
        className={`group relative transition-transform duration-200 hover:scale-110 focus:outline-none flex items-center justify-center cursor-pointer ${
          isOpen
            ? "w-11 h-11 rounded-full bg-black/80 hover:bg-black border border-white/25 shadow-lg backdrop-blur-md"
            : "w-20 h-20 bg-transparent drop-shadow-[0_6px_16px_rgba(16,185,129,0.35)]"
        }`}
      >
        {isOpen ? (
          <X className="w-5 h-5 text-white" />
        ) : (
          <div className="w-20 h-20 pointer-events-none">
            <LottieAnimation />
          </div>
        )}
      </button>
    </div>
  );
}
