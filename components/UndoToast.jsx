"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";

export default function UndoToast({
  text,
  buttonLabel = "Undo",
  reducedMotion = false,
  onAction,
  onExpire,
  durationMs = 6000,
}) {
  const osReducedMotion = useReducedMotion();
  const prefersReducedMotion = osReducedMotion || reducedMotion;
  const pausedRef = useRef(false);
  const remainingRef = useRef(durationMs);
  const lastTickRef = useRef(Date.now());

  useEffect(() => {
    if (!onExpire) return;
    remainingRef.current = durationMs;
    lastTickRef.current = Date.now();

    const interval = setInterval(() => {
      const now = Date.now();
      const delta = now - lastTickRef.current;
      lastTickRef.current = now;
      if (pausedRef.current) return;
      remainingRef.current -= delta;
      if (remainingRef.current <= 0) {
        clearInterval(interval);
        onExpire();
      }
    }, 100);

    return () => clearInterval(interval);
  }, [text, durationMs, onExpire]);

  return (
    <motion.div
      role="status"
      aria-live="polite"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12 }}
      transition={{ duration: 0.2 }}
      className="flex h-[56px] w-full items-center rounded-[16px] bg-[#222222] pl-[18px] pr-[6px]"
    >
      <p className="min-w-0 flex-1 truncate text-[17px] font-semibold leading-[22px] text-white">
        {text}
      </p>
      {buttonLabel && (
        <button
          type="button"
          onClick={onAction}
          onFocus={() => {
            pausedRef.current = true;
          }}
          onBlur={() => {
            pausedRef.current = false;
            lastTickRef.current = Date.now();
          }}
          className="flex h-[44px] shrink-0 cursor-pointer items-center justify-center rounded-[22px] border-0 bg-[#3a3a3a] px-[16px] text-[15px] font-semibold leading-[20px] text-white transition-transform active:scale-[0.94]"
        >
          {buttonLabel}
        </button>
      )}
    </motion.div>
  );
}
