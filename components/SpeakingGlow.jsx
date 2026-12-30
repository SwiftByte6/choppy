"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/**
 * Gemini-style luminous blue/cyan/white aurora glow along the bottom edge
 * when Choppy is listening/speaking. Uses only GPU transform & opacity.
 */
export default function SpeakingGlow({ active = false, contained = false }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className={`pointer-events-none inset-0 z-10 overflow-hidden ${
            contained ? "absolute" : "fixed"
          }`}
        >
          {/* Wide soft outer blue halo fading upward into black */}
          <motion.div
            animate={
              prefersReducedMotion
                ? { opacity: 0.75 }
                : {
                    opacity: [0.6, 0.92, 0.6],
                    scaleX: [1, 1.1, 1],
                    scaleY: [1, 1.14, 1],
                  }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : {
                    duration: 2.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
            }
            className="absolute -bottom-[68px] left-1/2 h-[220px] w-[135%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.75)_0%,rgba(7,89,245,0.48)_38%,rgba(14,165,233,0.18)_62%,rgba(0,0,0,0)_80%)] blur-[28px] will-change-transform"
          />

          {/* Drifting left cyan-blue wave */}
          <motion.div
            animate={
              prefersReducedMotion
                ? { opacity: 0.6 }
                : {
                    x: ["-10%", "14%", "-10%"],
                    scaleY: [0.95, 1.2, 0.95],
                    opacity: [0.55, 0.85, 0.55],
                  }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : {
                    duration: 3.1,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
            }
            className="absolute -bottom-[28px] left-[4%] h-[96px] w-[62%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(96,165,250,0.95)_0%,rgba(37,99,235,0.55)_48%,rgba(0,0,0,0)_78%)] blur-[18px] will-change-transform"
          />

          {/* Drifting right royal-blue/sky wave */}
          <motion.div
            animate={
              prefersReducedMotion
                ? { opacity: 0.6 }
                : {
                    x: ["10%", "-14%", "10%"],
                    scaleY: [1.1, 0.9, 1.1],
                    opacity: [0.6, 0.9, 0.6],
                  }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : {
                    duration: 2.7,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
            }
            className="absolute -bottom-[26px] right-[4%] h-[96px] w-[62%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.92)_0%,rgba(7,89,245,0.58)_50%,rgba(0,0,0,0)_78%)] blur-[18px] will-change-transform"
          />

          {/* White-hot luminous bottom rim (matches the bright wave base in the reference) */}
          <motion.div
            animate={
              prefersReducedMotion
                ? { opacity: 0.85 }
                : {
                    opacity: [0.72, 1, 0.72],
                    scaleX: [0.92, 1.12, 0.92],
                  }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : {
                    duration: 1.9,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
            }
            className="absolute -bottom-[14px] left-1/2 h-[38px] w-[88%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.95)_0%,rgba(186,230,253,0.85)_38%,rgba(59,130,246,0.4)_68%,rgba(0,0,0,0)_85%)] blur-[10px] will-change-transform"
          />

          {/* Left & right lower-edge neon aura hugging the screen sides — soft top fade mask */}
          <motion.div
            animate={
              prefersReducedMotion
                ? { opacity: 0.7 }
                : { opacity: [0.45, 0.88, 0.45] }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : {
                    duration: 2.0,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.15,
                  }
            }
            style={{
              WebkitMaskImage:
                "linear-gradient(to top, black 0%, black 50%, transparent 100%)",
              maskImage:
                "linear-gradient(to top, black 0%, black 50%, transparent 100%)",
            }}
            className="absolute inset-x-0 bottom-0 h-[65%] shadow-[inset_0_-24px_48px_-8px_rgba(96,165,250,0.75),inset_0_-6px_18px_-2px_rgba(224,242,254,0.75),inset_14px_-12px_32px_-12px_rgba(59,130,246,0.8),inset_-14px_-12px_32px_-12px_rgba(56,189,248,0.8)]"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
