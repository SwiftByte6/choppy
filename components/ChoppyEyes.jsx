"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useAnimationControls, useReducedMotion } from "framer-motion";

/**
 * Exact Figma SVG geometries for Choppy's two eyes inside a 200x90 box.
 * Rules from Figma `Eye animations`:
 * - Changing from any mood to any other takes 300ms with cubic-bezier(0.3, 1.3, 0.5, 1)
 * - Blinking & glancing only happen while resting (idle)
 * - Separate layers: glance -> reaction -> blink -> eye shape
 * - Hops grow from bottom of eyes; shake & blink grow from center
 * - With reduce motion: no movement, just switch the shape
 */
const EYE_SHAPES = {
  idle: {
    left: {
      x: 23,
      y: 18,
      w: 68,
      h: 54,
      d: "M0 0H68V54H0V0Z",
    },
    right: {
      x: 107,
      y: 10,
      w: 70,
      h: 62,
      d: "M0 0H70V62H0V0Z",
    },
  },
  happy: {
    left: {
      x: 15,
      y: 7,
      w: 76,
      h: 60,
      d: "M0 0H76V37.8C65.2164 33.5399 51.8141 31.2187 38 31.2187C24.1859 31.2187 10.7836 33.5399 0 37.8V0Z",
    },
    right: {
      x: 107,
      y: 0,
      w: 78,
      h: 66,
      d: "M0 0H78V41.6C66.9326 36.9139 53.1776 34.3606 39 34.3606C24.8224 34.3606 11.0674 36.9139 0 41.6L0 0Z",
    },
  },
  listening: {
    left: {
      x: 17,
      y: 11,
      w: 74,
      h: 64,
      d: "M0 0H74V64H0V0Z",
    },
    right: {
      x: 107,
      y: 3,
      w: 76,
      h: 72,
      d: "M0 0H76V72H0V0Z",
    },
  },
  angry: {
    left: {
      x: 21,
      y: 27,
      w: 70,
      h: 48,
      d: "M0 10L70 32.8V48H0V10Z",
    },
    right: {
      x: 107,
      y: 21,
      w: 72,
      h: 52,
      d: "M0 34.9L72 11.5V52H0V34.9Z",
    },
  },
};

const MOOD_EASE = [0.3, 1.3, 0.5, 1];
const GLANCE_SPOTS = [-22, 0, 19];

export default function ChoppyEyes({ mood = "idle", pokeCount = 0, onPoke }) {
  const prefersReducedMotion = useReducedMotion();
  const [glanceX, setGlanceX] = useState(0);
  const lastGlanceRef = useRef(0);

  const reactionControls = useAnimationControls();
  const blinkControls = useAnimationControls();

  const shape = EYE_SHAPES[mood] || EYE_SHAPES.idle;

  // 1. Glance loop (idle only): 83ms ease-in-out, never same spot twice in a row
  useEffect(() => {
    if (mood !== "idle" || prefersReducedMotion) {
      setGlanceX(0);
      lastGlanceRef.current = 0;
      return;
    }

    let cancelled = false;
    let timer;

    const scheduleNext = () => {
      const current = lastGlanceRef.current;
      const holdMs =
        current === 0
          ? 1500 + Math.random() * 2000 // centre: 1.5 to 3.5s
          : 500 + Math.random() * 600; // side: 0.5 to 1.1s

      timer = setTimeout(() => {
        if (cancelled) return;
        const choices = GLANCE_SPOTS.filter((s) => s !== current);
        const next = choices[Math.floor(Math.random() * choices.length)];
        lastGlanceRef.current = next;
        setGlanceX(next);
        scheduleNext();
      }, holdMs);
    };

    scheduleNext();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [mood, prefersReducedMotion]);

  // 2. Blink loop (idle only): 33ms close (scaleY 0, scaleX 1.23), 70ms open, 50% double blink 390ms apart
  useEffect(() => {
    if (mood !== "idle" || prefersReducedMotion) {
      blinkControls.set({ scaleY: 1, scaleX: 1 });
      return;
    }

    let cancelled = false;
    let timer;

    const doBlink = async () => {
      if (cancelled) return;
      await blinkControls.start({
        scaleY: 0,
        scaleX: 1.23,
        transition: { duration: 0.033, ease: "easeIn" },
      });
      if (cancelled) return;
      await blinkControls.start({
        scaleY: 1,
        scaleX: 1,
        transition: { duration: 0.07, ease: "easeOut" },
      });
    };

    const scheduleBlink = () => {
      const waitMs = 1500 + Math.random() * 2500;
      timer = setTimeout(async () => {
        if (cancelled) return;
        await doBlink();
        if (Math.random() < 0.5 && !cancelled) {
          timer = setTimeout(async () => {
            if (cancelled) return;
            await doBlink();
            scheduleBlink();
          }, 390);
        } else {
          scheduleBlink();
        }
      }, waitMs);
    };

    scheduleBlink();
    return () => {
      cancelled = true;
      clearTimeout(timer);
      blinkControls.stop();
    };
  }, [mood, prefersReducedMotion, blinkControls]);

  // 3. Reaction layer (happy hop, listening perk + breathe, angry puff + shake)
  useEffect(() => {
    let cancelled = false;

    if (prefersReducedMotion) {
      reactionControls.set({ x: 0, y: 0, scaleX: 1, scaleY: 1 });
      return;
    }

    const runReaction = async () => {
      reactionControls.stop();
      // Always start from rest
      reactionControls.set({ x: 0, y: 0, scaleX: 1, scaleY: 1 });

      if (mood === "happy") {
        // Two hops: 180ms up & stretch, 140ms land & squash 90%, 350ms spring back
        for (let i = 0; i < 2; i++) {
          if (cancelled) return;
          await reactionControls.start({
            y: -16,
            scaleY: 1.08,
            scaleX: 0.94,
            transition: { duration: 0.18, ease: "easeOut" },
          });
          if (cancelled) return;
          await reactionControls.start({
            y: 0,
            scaleY: 0.9,
            scaleX: 1.06,
            transition: { duration: 0.14, ease: "easeIn" },
          });
          if (cancelled) return;
          await reactionControls.start({
            y: 0,
            scaleY: 1,
            scaleX: 1,
            transition: { duration: 0.35, ease: MOOD_EASE },
          });
        }
      } else if (mood === "listening") {
        // Perk up 8px & 4% bigger (160ms), settle (450ms), breathe 6% every 1.2s
        await reactionControls.start({
          y: -8,
          scaleX: 1.04,
          scaleY: 1.04,
          transition: { duration: 0.16, ease: "easeOut" },
        });
        if (cancelled) return;
        await reactionControls.start({
          y: 0,
          scaleX: 1,
          scaleY: 1,
          transition: { duration: 0.45, ease: "easeInOut" },
        });
        if (cancelled) return;
        reactionControls.start({
          scaleX: [1, 1.06, 1],
          scaleY: [1, 1.06, 1],
          transition: {
            duration: 1.2,
            repeat: Infinity,
            ease: "easeInOut",
          },
        });
      } else if (mood === "angry") {
        // Puff up 8% (100ms) + shake (9, 9, 7, 7, 3px over 420ms), spring back (400ms)
        await reactionControls.start({
          scaleX: 1.08,
          scaleY: 1.08,
          x: [0, -9, 9, -7, 7, -3, 0],
          transition: {
            scaleX: { duration: 0.1, ease: "easeOut" },
            scaleY: { duration: 0.1, ease: "easeOut" },
            x: { duration: 0.42, ease: "easeInOut" },
          },
        });
        if (cancelled) return;
        await reactionControls.start({
          scaleX: 1,
          scaleY: 1,
          x: 0,
          transition: { duration: 0.4, ease: MOOD_EASE },
        });
      }
    };

    runReaction();
    return () => {
      cancelled = true;
      reactionControls.stop();
    };
  }, [mood, pokeCount, prefersReducedMotion, reactionControls]);

  const shapeTransition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.3, ease: MOOD_EASE };

  const reactionOrigin = mood === "happy" ? "50% 100%" : "50% 50%";

  return (
    <button
      type="button"
      onClick={onPoke}
      aria-label="Poke Choppy"
      className="relative flex h-[90px] w-[200px] cursor-pointer items-center justify-center rounded-[20px] border-0 bg-transparent p-0 focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#0759f5]"
    >
      {/* Layer 1: Glance (idle horizontal shift, GPU transform only) */}
      <motion.div
        aria-hidden="true"
        className="relative h-[90px] w-[200px] will-change-transform"
        animate={{ x: prefersReducedMotion ? 0 : glanceX }}
        transition={{ duration: 0.083, ease: "easeInOut" }}
      >
        {/* Layer 2: Reaction (hop / perk + breathe / puff + shake, GPU transform only) */}
        <motion.div
          className="relative h-[90px] w-[200px] will-change-transform"
          animate={reactionControls}
          style={{ transformOrigin: reactionOrigin }}
        >
          {/* Layer 3: Blink (idle vertical squash, GPU transform only) */}
          <motion.div
            className="relative h-[90px] w-[200px] will-change-transform"
            animate={blinkControls}
            style={{ transformOrigin: "50% 50%" }}
          >
            {/* Layer 4: Eye shape (Left SVG) */}
            <motion.svg
              className="absolute block will-change-transform"
              width={shape.left.w}
              height={shape.left.h}
              viewBox={`0 0 ${shape.left.w} ${shape.left.h}`}
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              initial={false}
              animate={{
                x: shape.left.x,
                y: shape.left.y,
              }}
              transition={shapeTransition}
            >
              <motion.path
                fill="#0759F5"
                initial={false}
                animate={{ d: shape.left.d }}
                transition={shapeTransition}
              />
            </motion.svg>

            {/* Layer 4: Eye shape (Right SVG) */}
            <motion.svg
              className="absolute block will-change-transform"
              width={shape.right.w}
              height={shape.right.h}
              viewBox={`0 0 ${shape.right.w} ${shape.right.h}`}
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              initial={false}
              animate={{
                x: shape.right.x,
                y: shape.right.y,
              }}
              transition={shapeTransition}
            >
              <motion.path
                fill="#0759F5"
                initial={false}
                animate={{ d: shape.right.d }}
                transition={shapeTransition}
              />
            </motion.svg>
          </motion.div>
        </motion.div>
      </motion.div>
    </button>
  );
}
