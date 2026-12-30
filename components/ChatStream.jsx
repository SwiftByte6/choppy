"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

export default function ChatStream({
  messages = [],
  showExamples = false,
  compact = false,
  onAction,
  onExampleClick,
}) {
  const scrollRef = useRef(null);
  const [playingId, setPlayingId] = useState(null);
  const prefersReducedMotion = useReducedMotion();

  const scrollToBottom = () => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages.length, showExamples]);

  // Dev-note fix: also scroll to newest message on resize/rotate
  useEffect(() => {
    window.addEventListener("resize", scrollToBottom);
    return () => window.removeEventListener("resize", scrollToBottom);
  }, []);

  const togglePlayAudio = (id) => {
    if (playingId === id) {
      setPlayingId(null);
      return;
    }
    setPlayingId(id);
    setTimeout(() => {
      setPlayingId((prev) => (prev === id ? null : prev));
    }, 3500);
  };

  return (
    <div className="relative flex max-h-full w-full flex-col justify-end overflow-hidden">
      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-label="Conversation with Choppy"
        style={{
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0px, black 40px, black 100%)",
          maskImage:
            "linear-gradient(to bottom, transparent 0px, black 40px, black 100%)",
        }}
        className={`choppy-scroll flex max-h-full w-full flex-col justify-end overflow-y-auto pt-[32px] ${
          compact ? "px-[16px]" : "px-[24px] sm:px-[44.5px]"
        }`}
      >
        <div className="flex w-full flex-col gap-[10px]">
          {messages.map((msg) => {
            if (msg.from === "day") {
              return (
                <p
                  key={msg.id}
                  className="w-full text-center text-[14px] font-medium leading-[20px] text-[#8a8a8a]"
                >
                  {msg.text}
                </p>
              );
            }

            if (msg.from === "you") {
              return (
                <motion.div
                  key={msg.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex w-full flex-col items-end"
                >
                  {msg.isAudio ? (
                    <button
                      type="button"
                      onClick={() => togglePlayAudio(msg.id)}
                      className="flex min-h-[44px] cursor-pointer items-center gap-[8px] rounded-[22px] border-0 bg-[#222222] px-[14px] text-[15px] font-semibold leading-[20px] text-white"
                    >
                      <span aria-hidden="true">
                        {playingId === msg.id ? "■" : "▶"}
                      </span>
                      <span>
                        {playingId === msg.id ? "Playing…" : msg.text}
                      </span>
                    </button>
                  ) : (
                    <p
                      className={`max-w-[85%] text-right text-[18px] font-bold leading-[24px] text-[#8a8a8a] [word-break:break-word] ${
                        msg.isPending ? "animate-pulse" : ""
                      }`}
                    >
                      {msg.text}
                    </p>
                  )}
                </motion.div>
              );
            }

            const isError = msg.from === "error";
            return (
              <motion.div
                key={msg.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="flex w-full flex-col items-start gap-[10px]"
              >
                <p
                  className={`max-w-[85%] text-[18px] font-bold leading-[24px] [word-break:break-word] ${
                    isError ? "text-[#ff8a80]" : "text-white"
                  } ${msg.isPending ? "animate-pulse" : ""}`}
                >
                  {msg.text}
                </p>

                {msg.actions && msg.actions.length > 0 && (
                  <div className="flex flex-wrap items-center gap-[10px]">
                    {msg.actions.map((act) => (
                      <button
                        key={act.label}
                        type="button"
                        onClick={() => onAction?.(act.action, msg)}
                        className={`flex h-[44px] cursor-pointer items-center justify-center rounded-[22px] border-0 px-[16px] text-[15px] font-semibold leading-[20px] text-white ${
                          act.kind === "quiet"
                            ? "bg-[#222222]"
                            : act.kind === "danger"
                              ? "bg-[#d93025]"
                              : "bg-[#0759f5]"
                        }`}
                      >
                        {act.label}
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })}

          {showExamples && (
            <div className="flex w-full flex-col items-start text-[14px] font-medium leading-[20px] text-[#8a8a8a]">
              <p>Try saying</p>
              {[
                "Remind me to call mom at 6",
                "Alex owes me 250 for the movie",
                "What do I have today?",
              ].map((phrase) => (
                <button
                  key={phrase}
                  type="button"
                  onClick={() => onExampleClick?.(phrase)}
                  className="cursor-pointer border-0 bg-transparent p-0 text-left text-[14px] font-medium leading-[20px] text-[#8a8a8a] transition-colors hover:text-white"
                >
                  “{phrase}”
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
