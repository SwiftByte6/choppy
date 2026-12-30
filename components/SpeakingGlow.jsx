"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/**
 * Full-width ambient blue glow hugging the entire curved bottom edge and
 * corners of the mobile viewport when Choppy is listening/speaking.
 *
 * Uses wide, overlapping elliptical radial gradients that extend past the
 * left/right viewport edges so there are never rectangular clipping boundaries
 * or concentrated hotspots. GPU-composited (opacity/transform only).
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
          transition={{ duration: 0.4, ease: "easeOut" }}
          className={`pointer-events-none inset-0 z-0 overflow-hidden ${
            contained ? "absolute rounded-[inherit]" : "fixed h-dvh w-screen"
          }`}
        >
          {/* 1. Wide atmospheric blue bed spanning past both edges, fading softly upward */}
          <motion.div
            animate={
              prefersReducedMotion
                ? { opacity: 0.85 }
                : {
                    opacity: [0.72, 1, 0.72],
                    scaleY: [1, 1.06, 1],
                  }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : {
                    duration: 3.4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
            }
            style={{
              background:
                "radial-gradient(ellipse 90% 95% at 50% 106%, rgba(7, 89, 245, 0.62) 0%, rgba(29, 110, 255, 0.36) 36%, rgba(7, 89, 245, 0.14) 64%, rgba(0, 0, 0, 0) 96%)",
              transformOrigin: "50% 100%",
            }}
            className={`absolute inset-x-[-18%] bottom-0 will-change-transform ${
              contained ? "h-[52%]" : "h-[50dvh]"
            }`}
          />

          {/* 2. Continuous corner-to-corner bottom illumination (brighter centre, fading toward corners) */}
          <motion.div
            animate={
              prefersReducedMotion
                ? { opacity: 0.9 }
                : {
                    opacity: [0.78, 1, 0.78],
                    scaleX: [1, 1.04, 1],
                  }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : {
                    duration: 2.8,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
            }
            style={{
              background:
                "radial-gradient(ellipse 78% 100% at 50% 102%, rgba(96, 165, 250, 0.68) 0%, rgba(56, 189, 248, 0.38) 38%, rgba(7, 89, 245, 0.18) 70%, rgba(0, 0, 0, 0) 100%)",
              transformOrigin: "50% 100%",
            }}
            className={`absolute inset-x-[-14%] bottom-0 will-change-transform ${
              contained ? "h-[30%]" : "h-[28dvh]"
            }`}
          />

          {/* 3. Left bottom-corner ambient wrap */}
          <motion.div
            animate={
              prefersReducedMotion
                ? { opacity: 0.65 }
                : {
                    opacity: [0.5, 0.8, 0.5],
                    scale: [1, 1.06, 1],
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
            style={{
              background:
                "radial-gradient(ellipse 60% 80% at 0% 100%, rgba(59, 130, 246, 0.45) 0%, rgba(7, 89, 245, 0.22) 45%, rgba(0, 0, 0, 0) 85%)",
              transformOrigin: "0% 100%",
            }}
            className={`absolute bottom-0 left-[-6%] w-[68%] will-change-transform ${
              contained ? "h-[34%]" : "h-[32dvh]"
            }`}
          />

          {/* 4. Right bottom-corner ambient wrap */}
          <motion.div
            animate={
              prefersReducedMotion
                ? { opacity: 0.65 }
                : {
                    opacity: [0.55, 0.85, 0.55],
                    scale: [1.04, 1, 1.04],
                  }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : {
                    duration: 2.9,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.2,
                  }
            }
            style={{
              background:
                "radial-gradient(ellipse 60% 80% at 100% 100%, rgba(56, 189, 248, 0.44) 0%, rgba(7, 89, 245, 0.22) 45%, rgba(0, 0, 0, 0) 85%)",
              transformOrigin: "100% 100%",
            }}
            className={`absolute bottom-0 right-[-6%] w-[68%] will-change-transform ${
              contained ? "h-[34%]" : "h-[32dvh]"
            }`}
          />

          {/* 5. Soft diffused luminous rim directly along the viewport bottom edge */}
          <motion.div
            animate={
              prefersReducedMotion
                ? { opacity: 0.85 }
                : {
                    opacity: [0.7, 1, 0.7],
                    scaleX: [0.98, 1.05, 0.98],
                  }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : {
                    duration: 2.3,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
            }
            style={{
              background:
                "radial-gradient(ellipse 72% 100% at 50% 100%, rgba(219, 234, 254, 0.58) 0%, rgba(125, 211, 252, 0.42) 30%, rgba(59, 130, 246, 0.22) 60%, rgba(0, 0, 0, 0) 96%)",
              transformOrigin: "50% 100%",
            }}
            className={`absolute inset-x-[-8%] bottom-0 will-change-transform ${
              contained ? "h-[16%]" : "h-[14dvh] max-h-[140px]"
            }`}
          />

          {/* 6. Soft bottom & side edge inset aura that curves seamlessly into screen corners */}
          <motion.div
            animate={
              prefersReducedMotion
                ? { opacity: 0.65 }
                : { opacity: [0.45, 0.82, 0.45] }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : {
                    duration: 2.4,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.1,
                  }
            }
            style={{
              WebkitMaskImage:
                "linear-gradient(to top, black 0%, black 40%, transparent 100%)",
              maskImage:
                "linear-gradient(to top, black 0%, black 40%, transparent 100%)",
              boxShadow:
                "inset 0 -22px 54px -10px rgba(96, 165, 250, 0.65), inset 0 -6px 20px -4px rgba(219, 234, 254, 0.6), inset 18px -14px 40px -16px rgba(59, 130, 246, 0.55), inset -18px -14px 40px -16px rgba(56, 189, 248, 0.55)",
            }}
            className={`absolute inset-x-0 bottom-0 ${
              contained ? "h-[55%] rounded-b-[inherit]" : "h-[55dvh]"
            }`}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
